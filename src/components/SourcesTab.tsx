import { useState, useEffect } from "react";
import type { PlayerStatus, AudioOutputModeInfo } from "../types";
import { PlaybackMode, getPlaybackModeName, AudioOutputHardwareMode } from "../types";
import { getAudioOutputMode, setAudioOutputMode } from "../api";

interface Props {
  selectedIp: string;
  playerStatus?: PlayerStatus;
  onSwitchSource: (source: string) => void;
}

const SOURCES: { label: string; icon: string; mode: string; playbackMode: number }[] = [
  { label: "Wi-Fi",     icon: "📶", mode: "wifi",      playbackMode: PlaybackMode.WiimuDefault },
  { label: "Bluetooth", icon: "🔷", mode: "bluetooth", playbackMode: PlaybackMode.Bluetooth },
  { label: "Aux In",    icon: "🎵", mode: "line-in",   playbackMode: PlaybackMode.AuxIn },
  { label: "Optical",   icon: "💿", mode: "optical",   playbackMode: PlaybackMode.OpticalIn },
  { label: "USB",       icon: "💾", mode: "udisk",     playbackMode: PlaybackMode.UsbDisk },
];

interface OutputOption {
  label: string;
  description: string;
  mode: AudioOutputHardwareMode;
}

const OUTPUT_MODES: OutputOption[] = [
  { label: "SPDIF", description: "Digital optical / coaxial", mode: AudioOutputHardwareMode.SPDIF },
  { label: "AUX",   description: "3.5 mm analogue line out",  mode: AudioOutputHardwareMode.AUX  },
  { label: "COAX",  description: "Coaxial digital out",       mode: AudioOutputHardwareMode.COAX },
];

export default function SourcesTab({ selectedIp, playerStatus, onSwitchSource }: Props) {
  const currentMode = parseInt(playerStatus?.mode ?? "-1", 10);
  const currentLabel = getPlaybackModeName(playerStatus?.mode);

  const [outputInfo, setOutputInfo]     = useState<AudioOutputModeInfo | null>(null);
  const [outputLoading, setOutputLoading] = useState(false);
  const [settingMode, setSettingMode]   = useState<number | null>(null);
  const [outputError, setOutputError]   = useState<string | null>(null);

  const fetchOutputMode = async () => {
    setOutputLoading(true);
    setOutputError(null);
    try {
      setOutputInfo(await getAudioOutputMode(selectedIp));
    } catch (e) {
      setOutputError(String(e));
    } finally {
      setOutputLoading(false);
    }
  };

  useEffect(() => { fetchOutputMode(); }, [selectedIp]); // eslint-disable-line

  const handleSetOutput = async (mode: AudioOutputHardwareMode) => {
    setSettingMode(mode);
    setOutputError(null);
    try {
      await setAudioOutputMode(selectedIp, mode);
      setTimeout(fetchOutputMode, 600);
    } catch (e) {
      setOutputError(String(e));
    } finally {
      setSettingMode(null);
    }
  };

  const currentHwMode = outputInfo?.hardware ? parseInt(outputInfo.hardware, 10) : null;

  return (
    <div>
      {/* ── Input Source ─────────────────────── */}
      <div className="section-heading">
        Input Source
        {playerStatus?.mode !== undefined && (
          <span style={{ color: "var(--amber)", marginLeft: 8 }}>· {currentLabel}</span>
        )}
      </div>

      <div className="source-grid">
        {SOURCES.map(s => (
          <button
            key={s.mode}
            className={`source-btn ${currentMode === s.playbackMode ? "active" : ""}`}
            onClick={() => onSwitchSource(s.mode)}
          >
            <div style={{ fontSize: 22, marginBottom: 5 }}>{s.icon}</div>
            <div>{s.label}</div>
          </button>
        ))}
      </div>

      {/* Passive / streaming sources */}
      <div style={{ marginTop: 14 }}>
        {[
          PlaybackMode.AirPlay,
          PlaybackMode.SpotifyConnect,
          PlaybackMode.TidalConnect,
          PlaybackMode.ThirdPartyDlna,
          PlaybackMode.Mirror,
        ].map(m => (
          <div
            key={m}
            style={{
              display: "flex", alignItems: "center", gap: 8,
              fontFamily: "var(--font-mono)", fontSize: 11,
              color: currentMode === m ? "var(--amber)" : "var(--text-3)",
              padding: "3px 0",
            }}
          >
            <span style={{
              width: 5, height: 5, borderRadius: "50%", flexShrink: 0,
              background: currentMode === m ? "var(--amber)" : "var(--border-2)",
              display: "inline-block",
            }} />
            {getPlaybackModeName(String(m))}
            <span style={{ fontSize: 10, opacity: 0.6 }}>— streaming, auto-detected</span>
          </div>
        ))}
      </div>

      <div className="divider" />

      {/* ── Audio Output Mode ─────────────────── */}
      <div className="section-heading" style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span>
          Audio Output
          {currentHwMode !== null && (
            <span style={{ color: "var(--amber)", marginLeft: 8 }}>
              · {OUTPUT_MODES.find(o => o.mode === currentHwMode)?.label ?? `Mode ${currentHwMode}`}
            </span>
          )}
        </span>
        <button
          className="btn btn-ghost"
          style={{ fontSize: 10, padding: "2px 9px", marginBottom: 8 }}
          onClick={fetchOutputMode}
          disabled={outputLoading}
        >
          {outputLoading
            ? <div className="spinner" style={{ width: 10, height: 10 }} />
            : "⟳"}
        </button>
      </div>

      {outputError && (
        <div style={{
          fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--red)",
          marginBottom: 10, padding: "6px 10px",
          background: "rgba(192,80,80,0.08)", borderRadius: "var(--radius)",
          border: "1px solid rgba(192,80,80,0.2)",
        }}>
          {outputError}
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
        {OUTPUT_MODES.map(opt => {
          const isActive  = currentHwMode === opt.mode;
          const isSetting = settingMode === opt.mode;
          return (
            <OutputCard
              key={opt.mode}
              opt={opt}
              isActive={isActive}
              isSetting={isSetting}
              disabled={outputLoading}
              onSelect={() => handleSetOutput(opt.mode)}
            />
          );
        })}
      </div>

      {/* BT Source / Audiocast status pills */}
      {outputInfo && (outputInfo.source !== undefined || outputInfo.audiocast !== undefined) && (
        <div style={{ marginTop: 14, display: "flex", gap: 10 }}>
          {outputInfo.source    !== undefined && <StatusPill label="BT Source Out"  active={outputInfo.source    === "1"} />}
          {outputInfo.audiocast !== undefined && <StatusPill label="Audiocast Out"  active={outputInfo.audiocast === "1"} />}
        </div>
      )}
    </div>
  );
}

// ── Output mode card ────────────────────────────────────────────────────────
function OutputCard({
  opt, isActive, isSetting, disabled, onSelect,
}: {
  opt: OutputOption;
  isActive: boolean;
  isSetting: boolean;
  disabled: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      onClick={onSelect}
      disabled={isSetting || disabled}
      style={{
        background: isActive ? "var(--amber-dim)" : "var(--bg-2)",
        border: `1px solid ${isActive ? "rgba(200,150,42,0.45)" : "var(--border)"}`,
        borderRadius: "var(--radius-lg)",
        padding: "18px 10px 14px",
        cursor: "pointer",
        display: "flex", flexDirection: "column", alignItems: "center", gap: 8,
        transition: "background 0.15s, border-color 0.15s, box-shadow 0.15s",
        boxShadow: isActive ? "0 0 18px var(--amber-glow)" : "none",
        opacity: isSetting ? 0.6 : 1,
        width: "100%",
      }}
      onMouseEnter={e => { if (!isActive) (e.currentTarget as HTMLElement).style.background = "var(--bg-3)"; }}
      onMouseLeave={e => { if (!isActive) (e.currentTarget as HTMLElement).style.background = "var(--bg-2)"; }}
    >
      <OutputModeIcon mode={opt.mode} active={isActive} />

      <span style={{
        fontFamily: "var(--font-mono)", fontSize: 14, fontWeight: 500, letterSpacing: 1,
        color: isActive ? "var(--amber-light)" : "var(--text-1)",
      }}>
        {isSetting ? "…" : opt.label}
      </span>

      <span style={{
        fontSize: 10, color: isActive ? "var(--amber)" : "var(--text-3)",
        textAlign: "center", lineHeight: 1.5,
      }}>
        {opt.description}
      </span>

      {isActive && (
        <span style={{
          fontFamily: "var(--font-mono)", fontSize: 9,
          color: "var(--amber)", letterSpacing: 2, textTransform: "uppercase",
          background: "rgba(200,150,42,0.12)", borderRadius: 10,
          padding: "2px 8px", marginTop: 2,
        }}>
          Active
        </span>
      )}
    </button>
  );
}

// ── SVG icons ─────────────────────────────────────────────────────────────
function OutputModeIcon({ mode, active }: { mode: AudioOutputHardwareMode; active: boolean }) {
  const color = active ? "var(--amber)" : "var(--text-3)";

  if (mode === AudioOutputHardwareMode.SPDIF) {
    // Optical burst — radiating rays
    return (
      <svg width={32} height={32} viewBox="0 0 32 32" fill="none">
        <circle cx="16" cy="16" r="4.5" fill={color} opacity={active ? 1 : 0.55} />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, i) => {
          const r = (deg * Math.PI) / 180;
          return (
            <line
              key={i}
              x1={16 + Math.cos(r) * 7}  y1={16 + Math.sin(r) * 7}
              x2={16 + Math.cos(r) * 13} y2={16 + Math.sin(r) * 13}
              stroke={color} strokeWidth={i % 2 === 0 ? 1.8 : 1}
              opacity={i % 2 === 0 ? 0.9 : 0.4}
            />
          );
        })}
      </svg>
    );
  }

  if (mode === AudioOutputHardwareMode.AUX) {
    // 3.5 mm jack plug silhouette
    return (
      <svg width={32} height={32} viewBox="0 0 32 32" fill="none">
        {/* shaft */}
        <rect x="5" y="14" width="22" height="4" rx="2" fill={color} opacity={0.65} />
        {/* tip band */}
        <circle cx="8"  cy="16" r="4" fill={color} opacity={0.9} />
        {/* ring bands */}
        <circle cx="15" cy="16" r="3" fill="none" stroke={color} strokeWidth={1.5} opacity={0.7} />
        <circle cx="22" cy="16" r="2.5" fill="none" stroke={color} strokeWidth={1.5} opacity={0.45} />
        {/* sleeve end */}
        <line x1="27" y1="12" x2="27" y2="20" stroke={color} strokeWidth={2} opacity={0.3} />
      </svg>
    );
  }

  // COAX — concentric circles (RCA-style)
  return (
    <svg width={32} height={32} viewBox="0 0 32 32" fill="none">
      <circle cx="16" cy="16" r="3"  fill={color} />
      <circle cx="16" cy="16" r="7"  stroke={color} strokeWidth={1.8} opacity={0.7} />
      <circle cx="16" cy="16" r="11" stroke={color} strokeWidth={1.2} opacity={0.4} />
      <circle cx="16" cy="16" r="14.5" stroke={color} strokeWidth={0.7} opacity={0.2} />
    </svg>
  );
}

// ── Status pill ───────────────────────────────────────────────────────────
function StatusPill({ label, active }: { label: string; active: boolean }) {
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 6,
      padding: "5px 12px", borderRadius: 20,
      background: active ? "rgba(82,168,124,0.1)" : "var(--bg-2)",
      border: `1px solid ${active ? "rgba(82,168,124,0.3)" : "var(--border)"}`,
      fontFamily: "var(--font-mono)", fontSize: 10,
      color: active ? "var(--green)" : "var(--text-3)", letterSpacing: 0.5,
    }}>
      <span style={{
        width: 5, height: 5, borderRadius: "50%",
        background: active ? "var(--green)" : "var(--text-3)",
        boxShadow: active ? "0 0 5px var(--green)" : "none",
      }} />
      {label}
    </div>
  );
}
