import type { PresetInfoResponse } from "../types";

interface Props {
  presets?: PresetInfoResponse;
  onPlayPreset: (num: number) => void;
}

export default function PresetsTab({ presets, onPlayPreset }: Props) {
  if (!presets) {
    return (
      <div className="empty-state" style={{ height: "auto", padding: "40px 0" }}>
        <div className="spinner" />
        <span style={{ color: "var(--text-3)", fontSize: 12 }}>Loading presets…</span>
      </div>
    );
  }

  const list = presets.preset_list ?? [];
  const total = Math.max(presets.preset_num, list.length, 6);

  // Fill up to total slots
  const slots = Array.from({ length: total }, (_, i) => {
    const num = i + 1;
    return list.find(p => p.number === num) ?? null;
  });

  return (
    <div>
      <div className="section-heading">Presets — {list.length} saved</div>
      <div className="presets-grid">
        {slots.map((preset, i) => {
          const num = i + 1;
          if (!preset) {
            return (
              <div key={num} className="preset-card preset-empty">
                <div className="preset-num">#{String(num).padStart(2, "0")}</div>
                <div className="preset-name" style={{ color: "var(--text-3)", fontSize: 12 }}>
                  Empty
                </div>
              </div>
            );
          }
          return (
            <div
              key={num}
              className="preset-card"
              onClick={() => onPlayPreset(preset.number)}
              title={preset.url}
            >
              <div className="preset-num">#{String(num).padStart(2, "0")}</div>
              <div className="preset-name">{preset.name || `Preset ${num}`}</div>
              {preset.source && (
                <div className="preset-source">{preset.source}</div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
