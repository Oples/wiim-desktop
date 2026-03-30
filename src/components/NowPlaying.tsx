import { useState } from "react";
import type { PlayerStatus, TrackMetadata } from "../types";
import { getPlaybackModeName, formatTime } from "../types";
import type { PlaybackStatus } from "../types";

interface Props {
  metadata?: TrackMetadata;
  playerStatus?: PlayerStatus;
  playbackStatus: PlaybackStatus;
  volume: number;
  muted: boolean;
  position: number;
  duration: number;
  loopMode: number;
  onTogglePlay: () => void;
  onStop: () => void;
  onNext: () => void;
  onPrev: () => void;
  onVolumeChange: (v: number) => void;
  onMuteToggle: () => void;
  onSeek: (secs: number) => void;
  onLoopMode: (mode: number) => void;
}

const LOOP_LABELS: Record<number, string> = {
  0: "⇄ All",
  1: "↻ One",
  2: "⇌ Shuffle+Loop",
  3: "⇀ Shuffle",
  4: "→ Linear",
};

export default function NowPlaying({
  metadata,
  playerStatus,
  playbackStatus,
  volume,
  muted,
  position,
  duration,
  loopMode,
  onTogglePlay,
  onStop,
  onNext,
  onPrev,
  onVolumeChange,
  onMuteToggle,
  onSeek,
  onLoopMode,
}: Props) {
  const [seeking, setSeeking] = useState(false);
  const [seekVal, setSeekVal] = useState(0);

  const progressPct =
    duration > 0
      ? Math.min(100, ((seeking ? seekVal : position) / duration) * 100)
      : 0;

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (duration <= 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    onSeek(pct * duration);
  };

  const cycleLooMode = () => {
    const next = (loopMode + 1) % 5;
    onLoopMode(next);
  };

  const title = metadata?.title || "—";
  const artist = metadata?.artist;
  const album = metadata?.album;
  const artUrl = metadata?.albumArtUri;
  const source = getPlaybackModeName(playerStatus?.mode);

  const bitInfo = [
    metadata?.sampleRate ? `${metadata.sampleRate} Hz` : null,
    metadata?.bitDepth ? `${metadata.bitDepth}-bit` : null,
  ]
    .filter(Boolean)
    .join(" / ");

  console.log("artUrl", artUrl);

  return (
    <div className="now-playing fade-in">
      <div className="track-info-block">
        {/* Album Art */}
        <div className="album-art">
          {artUrl ? (
            <img
              src={artUrl}
              alt={album || "Album art"}
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = "none";
              }}
            />
          ) : (
            <div className="album-art-placeholder">
              <div className="album-art-icon">♪</div>
            </div>
          )}
        </div>

        {/* Track text */}
        <div className="track-text">
          <div
            className="track-title font-serif"
            title={title}
            style={
              playbackStatus === "play" ? { color: "var(--amber-light)" } : {}
            }
          >
            {title}
          </div>
          {artist && <div className="track-artist">{artist}</div>}
          {album && <div className="track-album">{album}</div>}

          <div className="track-badges">
            {source && source !== "—" && (
              <span className="badge badge-source">{source}</span>
            )}
            {bitInfo && <span className="badge badge-quality">{bitInfo}</span>}
            {playerStatus?.plicount &&
              parseInt(playerStatus.plicount, 10) > 1 && (
                <span className="badge badge-quality">
                  {parseInt(playerStatus.plicurr ?? "1", 10) + 1} /{" "}
                  {playerStatus.plicount}
                </span>
              )}
          </div>
        </div>
      </div>

      {/* Progress */}
      <div className="progress-section">
        <div
          className="progress-bar-wrapper"
          onClick={handleProgressClick}
          onMouseDown={(e) => {
            setSeeking(true);
            const rect = e.currentTarget.getBoundingClientRect();
            const pct = Math.max(
              0,
              Math.min(1, (e.clientX - rect.left) / rect.width),
            );
            setSeekVal(pct * duration);
          }}
          onMouseMove={(e) => {
            if (!seeking) return;
            const rect = e.currentTarget.getBoundingClientRect();
            const pct = Math.max(
              0,
              Math.min(1, (e.clientX - rect.left) / rect.width),
            );
            setSeekVal(pct * duration);
          }}
          onMouseUp={(e) => {
            if (!seeking) return;
            const rect = e.currentTarget.getBoundingClientRect();
            const pct = Math.max(
              0,
              Math.min(1, (e.clientX - rect.left) / rect.width),
            );
            const secs = pct * duration;
            setSeeking(false);
            onSeek(secs);
          }}
          onMouseLeave={() => {
            if (seeking) setSeeking(false);
          }}
        >
          <div
            className="progress-bar-fill"
            style={{ width: `${progressPct}%` }}
          />
          <div
            className="progress-bar-thumb"
            style={{ left: `${progressPct}%` }}
          />
        </div>
        <div className="progress-times">
          <span>{formatTime(seeking ? seekVal : position)}</span>
          <span>{duration > 0 ? formatTime(duration) : "—"}</span>
        </div>
      </div>

      {/* Playback controls */}
      <div className="controls-row">
        <button
          className={`btn-icon ${loopMode !== 4 ? "active" : ""}`}
          style={{ fontSize: 12, width: 28, height: 28 }}
          onClick={cycleLooMode}
          title={LOOP_LABELS[loopMode] ?? "Loop"}
        >
          {loopMode === 2 || loopMode === 3 ? "⇌" : loopMode === 1 ? "↻" : "⇄"}
        </button>

        <button
          className="btn-icon"
          style={{ width: 36, height: 36 }}
          onClick={onPrev}
          title="Previous"
        >
          ⏮
        </button>

        <button
          className="btn-play-main"
          onClick={onTogglePlay}
          title={playbackStatus === "play" ? "Pause" : "Play"}
        >
          {playbackStatus === "loading" ? (
            <div className="spinner" style={{ borderTopColor: "#0b0b0d" }} />
          ) : playbackStatus === "play" ? (
            <span style={{ fontSize: 18 }}>⏸</span>
          ) : (
            <span style={{ marginLeft: 3, fontSize: 18 }}>▶</span>
          )}
        </button>

        <button
          className="btn-icon"
          style={{ width: 36, height: 36 }}
          onClick={onNext}
          title="Next"
        >
          ⏭
        </button>

        <button
          className="btn-icon"
          style={{ fontSize: 12, width: 28, height: 28 }}
          onClick={onStop}
          title="Stop"
        >
          ■
        </button>
      </div>

      {/* Volume */}
      <div className="volume-section">
        <button
          className={`btn-icon ${muted ? "active" : ""}`}
          style={{ fontSize: 13, width: 26, height: 26, flexShrink: 0 }}
          onClick={onMuteToggle}
          title={muted ? "Unmute" : "Mute"}
        >
          {muted ? "🔇" : volume === 0 ? "🔈" : volume < 50 ? "🔉" : "🔊"}
        </button>

        <input
          className="volume-slider"
          type="range"
          min={0}
          max={100}
          value={muted ? 0 : volume}
          style={{ "--pct": `${muted ? 0 : volume}%` } as React.CSSProperties}
          onChange={(e) => onVolumeChange(parseInt(e.target.value, 10))}
        />

        <span className="volume-num font-mono">{muted ? "M" : volume}</span>
      </div>

      {/* Loop mode label */}
      <div style={{ textAlign: "center", marginTop: 6 }}>
        <span
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: 10,
            color: "var(--text-3)",
            letterSpacing: 0.5,
          }}
        >
          {LOOP_LABELS[loopMode] ?? ""}
        </span>
      </div>
    </div>
  );
}
