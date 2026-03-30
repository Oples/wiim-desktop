import { useState } from "react";
import type { DeviceStatus, PresetInfoResponse, PlayerStatus } from "../types";
import PresetsTab from "./PresetsTab";
import DeviceInfoTab from "./DeviceInfoTab";
import SourcesTab from "./SourcesTab";
import MultiroomTab from "./MultiroomTab";
import RawCommandTab from "./RawCommandTab";

type Tab = "presets" | "info" | "sources" | "multiroom" | "raw";

interface Props {
  selectedIp: string;
  deviceStatus?: DeviceStatus;
  presets?: PresetInfoResponse;
  playerStatus?: PlayerStatus;
  onPlayPreset: (num: number) => void;
  onSwitchSource: (source: string) => void;
  onUngroup: () => void;
  onRawCommand: (cmd: string) => Promise<string>;
}

const TABS: { id: Tab; label: string }[] = [
  { id: "presets", label: "Presets" },
  { id: "info", label: "Device" },
  { id: "sources", label: "Sources" },
  { id: "multiroom", label: "Multiroom" },
  { id: "raw", label: "Raw CMD" },
];

export default function TabPanel({
  selectedIp,
  deviceStatus,
  presets,
  playerStatus,
  onPlayPreset,
  onSwitchSource,
  onUngroup,
  onRawCommand,
}: Props) {
  const [activeTab, setActiveTab] = useState<Tab>("presets");

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
      <div className="tab-bar">
        {TABS.map(t => (
          <button
            key={t.id}
            className={`tab-btn ${activeTab === t.id ? "active" : ""}`}
            onClick={() => setActiveTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="tab-panel">
        {activeTab === "presets" && (
          <PresetsTab presets={presets} onPlayPreset={onPlayPreset} />
        )}
        {activeTab === "info" && (
          <DeviceInfoTab deviceStatus={deviceStatus} playerStatus={playerStatus} ip={selectedIp} />
        )}
        {activeTab === "sources" && (
          <SourcesTab selectedIp={selectedIp} playerStatus={playerStatus} onSwitchSource={onSwitchSource} />
        )}
        {activeTab === "multiroom" && (
          <MultiroomTab ip={selectedIp} deviceStatus={deviceStatus} onUngroup={onUngroup} />
        )}
        {activeTab === "raw" && (
          <RawCommandTab onSend={onRawCommand} />
        )}
      </div>
    </div>
  );
}
