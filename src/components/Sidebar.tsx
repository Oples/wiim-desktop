import type { DiscoveredDevice } from "../types";

interface Props {
  devices: DiscoveredDevice[];
  selectedIp: string | null;
  scanning: boolean;
  onSelectDevice: (ip: string) => void;
  onScan: () => void;
}

export default function Sidebar({
  devices,
  selectedIp,
  scanning,
  onSelectDevice,
  onScan,
}: Props) {
  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <div className="logo-mark">
          <div className="logo-inner" />
        </div>
        <div>
          <div className="logo-title">WiiM</div>
          <div className="logo-subtitle">Desktop</div>
        </div>
      </div>

      <div className="sidebar-section-label">Devices</div>

      <div className="device-list">
        {scanning && (
          <div className="scanning-row">
            <div className="spinner" style={{ width: 12, height: 12 }} />
            <span>Scanning…</span>
          </div>
        )}

        {devices.map(dev => (
          <DeviceItem
            key={dev.ip}
            device={dev}
            selected={dev.ip === selectedIp}
            onSelect={() => onSelectDevice(dev.ip)}
          />
        ))}

        {!scanning && devices.length === 0 && (
          <div style={{ padding: "12px 8px", fontSize: 12, color: "var(--text-3)" }}>
            No devices found
          </div>
        )}
      </div>

      <div className="sidebar-actions">
        <button
          className="btn btn-ghost btn-full"
          onClick={onScan}
          disabled={scanning}
        >
          {scanning ? (
            <>
              <div className="spinner" style={{ width: 12, height: 12 }} />
              Scanning…
            </>
          ) : (
            <>⟳ Scan Network</>
          )}
        </button>
      </div>
    </div>
  );
}

function DeviceItem({
  device,
  selected,
  onSelect,
}: {
  device: DiscoveredDevice;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <div
      className={`device-item ${selected ? "selected" : ""}`}
      onClick={onSelect}
      title={device.uuid}
    >
      <div className={`device-dot ${selected ? "selected" : ""}`} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="device-item-name">{device.name || device.ip}</div>
        <div className="device-item-ip">{device.ip}</div>
        {device.firmware && (
          <div className="device-item-ip" style={{ marginTop: 1 }}>
            fw {device.firmware}
          </div>
        )}
      </div>
      {device.group === "1" && (
        <span
          style={{
            fontSize: 9,
            fontFamily: "var(--font-mono)",
            color: "var(--amber)",
            letterSpacing: 0.5,
          }}
        >
          SLV
        </span>
      )}
    </div>
  );
}
