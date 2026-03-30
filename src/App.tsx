import { useState, useEffect, useCallback, useRef } from "react";
import type {
  DiscoveredDevice,
  PlayerStatus,
  DeviceStatus,
  TrackMetadata,
  PresetInfoResponse,
} from "./types";
import {
  getPlaybackStatus,
  getVolumeInt,
  isMuted,
  currentPositionSeconds,
  totalLengthSeconds,
} from "./types";
import {
  discoverDevices,
  getPlayerStatus,
  getDeviceStatus,
  getTrackMetadata,
  getPresets,
  cmdTogglePause,
  cmdStop,
  cmdNext,
  cmdPrev,
  cmdMute,
  cmdUnmute,
  setVolume,
  setLoopMode,
  playPreset,
  cmdSeek,
  switchSource,
  ungroupAll,
  sendRawCommand,
} from "./api";
import Sidebar from "./components/Sidebar";
import NowPlaying from "./components/NowPlaying";
import TabPanel from "./components/TabPanel";

export default function App() {
  // ── Device discovery ──────────────────────────
  const [devices, setDevices] = useState<DiscoveredDevice[]>([]);
  const [selectedIp, setSelectedIp] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);

  // ── Per-device state ──────────────────────────
  const [playerStatus, setPlayerStatus] = useState<PlayerStatus | undefined>();
  const [deviceStatus, setDeviceStatus] = useState<DeviceStatus | undefined>();
  const [metadata, setMetadata] = useState<TrackMetadata | undefined>();
  const [presets, setPresets] = useState<PresetInfoResponse | undefined>();
  const [lastError, setLastError] = useState<string | null>(null);

  // ── Polling ────────────────────────────────────
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const selectedIpRef = useRef<string | null>(null);
  selectedIpRef.current = selectedIp;

  // ── Scan for devices ───────────────────────────
  const scan = useCallback(async () => {
    setScanning(true);
    try {
      const found = await discoverDevices(5, 3);
      setDevices(found);
      if (found.length > 0 && !selectedIp) {
        setSelectedIp(found[0].ip);
        selectDevice(found[0].ip);
      }
    } catch (e) {
      setLastError(String(e));
    } finally {
      setScanning(false);
    }
  }, [selectedIp]);

  // ── Fetch all data for selected device ────────
  const fetchAll = useCallback(async (ip: string) => {
    try {
      const [ps, ds, meta] = await Promise.allSettled([
        getPlayerStatus(ip),
        getDeviceStatus(ip),
        getTrackMetadata(ip),
      ]);
      if (ps.status === "fulfilled") setPlayerStatus(ps.value);
      if (ds.status === "fulfilled") setDeviceStatus(ds.value);
      if (meta.status === "fulfilled") setMetadata(meta.value ?? undefined);
      setLastError(null);
    } catch (e) {
      setLastError(String(e));
    }
  }, []);

  const fetchPresets = useCallback(async (ip: string) => {
    try {
      const p = await getPresets(ip);
      setPresets(p);
    } catch {
      /* optional */
    }
  }, []);

  // ── Select device ──────────────────────────────
  const selectDevice = useCallback(
    async (ip: string) => {
      setSelectedIp(ip);
      setPlayerStatus(undefined);
      setDeviceStatus(undefined);
      setMetadata(undefined);
      setPresets(undefined);
      await fetchAll(ip);
      await fetchPresets(ip);
    },
    [fetchAll, fetchPresets],
  );

  // ── Polling loop (every 2s) ────────────────────
  useEffect(() => {
    if (pollRef.current) clearInterval(pollRef.current);
    if (!selectedIp) return;

    fetchAll(selectedIp);

    pollRef.current = setInterval(() => {
      const ip = selectedIpRef.current;
      if (ip) {
        getPlayerStatus(ip)
          .then(setPlayerStatus)
          .catch(() => {});
        getTrackMetadata(ip)
          .then((m) => {
            console.log({ m });
            if (m) setMetadata(m);
          })
          .catch(() => {});
      }
    }, 2000);

    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [selectedIp, fetchAll]);

  // ── Auto scan on mount ─────────────────────────
  useEffect(() => {
    scan();
  }, []); // eslint-disable-line

  // ── Playback helpers ───────────────────────────
  const handleTogglePlay = async () => {
    if (!selectedIp) return;
    await cmdTogglePause(selectedIp);
    setTimeout(() => fetchAll(selectedIp!), 300);
  };

  const handleStop = async () => {
    if (!selectedIp) return;
    await cmdStop(selectedIp);
    setTimeout(() => fetchAll(selectedIp!), 300);
  };

  const handleNext = async () => {
    if (!selectedIp) return;
    await cmdNext(selectedIp);
    setTimeout(() => fetchAll(selectedIp!), 600);
  };

  const handlePrev = async () => {
    if (!selectedIp) return;
    await cmdPrev(selectedIp);
    setTimeout(() => fetchAll(selectedIp!), 600);
  };

  const handleVolumeChange = async (vol: number) => {
    if (!selectedIp) return;
    setPlayerStatus((prev) => (prev ? { ...prev, vol: String(vol) } : prev));
    await setVolume(selectedIp, vol);
  };

  const handleMuteToggle = async () => {
    if (!selectedIp) return;
    const muted = isMuted(playerStatus);
    if (muted) await cmdUnmute(selectedIp);
    else await cmdMute(selectedIp);
    setTimeout(
      () =>
        getPlayerStatus(selectedIp!)
          .then(setPlayerStatus)
          .catch(() => {}),
      300,
    );
  };

  const handleSeek = async (secs: number) => {
    if (!selectedIp) return;
    await cmdSeek(selectedIp, secs);
    setPlayerStatus((prev) =>
      prev ? { ...prev, curpos: String(Math.round(secs * 1000)) } : prev,
    );
  };

  const handleLoopMode = async (mode: number) => {
    if (!selectedIp) return;
    await setLoopMode(selectedIp, mode);
    setTimeout(
      () =>
        getPlayerStatus(selectedIp!)
          .then(setPlayerStatus)
          .catch(() => {}),
      300,
    );
  };

  const handlePlayPreset = async (num: number) => {
    if (!selectedIp) return;
    await playPreset(selectedIp, num);
    setTimeout(() => fetchAll(selectedIp!), 800);
  };

  const handleSwitchSource = async (source: string) => {
    if (!selectedIp) return;
    await switchSource(selectedIp, source);
    setTimeout(() => fetchAll(selectedIp!), 800);
  };

  const handleUngroup = async () => {
    if (!selectedIp) return;
    await ungroupAll(selectedIp);
    setTimeout(() => fetchAll(selectedIp!), 600);
  };

  const handleRawCommand = async (cmd: string): Promise<string> => {
    if (!selectedIp) return "No device selected";
    return sendRawCommand(selectedIp, cmd);
  };

  const playbackStatus = getPlaybackStatus(playerStatus);
  const volume = getVolumeInt(playerStatus);
  const muted = isMuted(playerStatus);
  const position = currentPositionSeconds(playerStatus);
  const duration = totalLengthSeconds(playerStatus);
  const loopMode = parseInt(playerStatus?.loop ?? "0", 10);

  return (
    <div className="app-shell">
      <Sidebar
        devices={devices}
        selectedIp={selectedIp}
        scanning={scanning}
        onSelectDevice={selectDevice}
        onScan={scan}
      />

      <div className="main-content">
        {selectedIp ? (
          <>
            <NowPlaying
              metadata={metadata}
              playerStatus={playerStatus}
              playbackStatus={playbackStatus}
              volume={volume}
              muted={muted}
              position={position}
              duration={duration}
              loopMode={loopMode}
              onTogglePlay={handleTogglePlay}
              onStop={handleStop}
              onNext={handleNext}
              onPrev={handlePrev}
              onVolumeChange={handleVolumeChange}
              onMuteToggle={handleMuteToggle}
              onSeek={handleSeek}
              onLoopMode={handleLoopMode}
            />

            <TabPanel
              selectedIp={selectedIp}
              deviceStatus={deviceStatus}
              presets={presets}
              playerStatus={playerStatus}
              onPlayPreset={handlePlayPreset}
              onSwitchSource={handleSwitchSource}
              onUngroup={handleUngroup}
              onRawCommand={handleRawCommand}
            />

            <div className="status-bar">
              <div className={`status-dot ${lastError ? "err" : "ok"}`} />
              <span>
                {lastError
                  ? `Error: ${lastError}`
                  : `Connected · ${selectedIp} · Polling every 2s`}
              </span>
            </div>
          </>
        ) : (
          <div className="empty-state">
            <div className="empty-icon">◎</div>
            <div className="empty-title">No Device Selected</div>
            <div className="empty-sub">
              {devices.length === 0
                ? "Scan your network to discover WiiM and LinkPlay devices."
                : "Select a device from the sidebar to begin."}
            </div>
            {scanning && <div className="spinner" />}
          </div>
        )}
      </div>
    </div>
  );
}
