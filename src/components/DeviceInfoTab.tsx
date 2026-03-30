import type { DeviceStatus, PlayerStatus } from "../types";
import { getPlaybackModeName } from "../types";

interface Props {
  deviceStatus?: DeviceStatus;
  playerStatus?: PlayerStatus;
  ip: string;
}

function InfoCard({ label, value }: { label: string; value?: string | null }) {
  if (!value) return null;
  return (
    <div className="info-card">
      <div className="info-label">{label}</div>
      <div className="info-value">{value}</div>
    </div>
  );
}

export default function DeviceInfoTab({ deviceStatus, playerStatus, ip }: Props) {
  if (!deviceStatus) {
    return (
      <div className="empty-state" style={{ height: "auto", padding: "40px 0" }}>
        <div className="spinner" />
      </div>
    );
  }

  const batteryPct = deviceStatus.battery_percent
    ? `${deviceStatus.battery_percent}%`
    : deviceStatus.battery
    ? `Raw: ${deviceStatus.battery}`
    : null;

  return (
    <div>
      <div className="section-heading">Device Information</div>
      <div className="info-grid">
        <InfoCard label="Name" value={deviceStatus.DeviceName} />
        <InfoCard label="IP Address" value={ip} />
        <InfoCard label="UUID" value={deviceStatus.uuid} />
        <InfoCard label="MAC" value={deviceStatus.MAC} />
        <InfoCard label="BT MAC" value={deviceStatus.BT_MAC} />
        <InfoCard label="Firmware" value={deviceStatus.firmware} />
        <InfoCard label="Hardware" value={deviceStatus.hardware} />
        <InfoCard label="SSID" value={deviceStatus.ssid} />
        <InfoCard label="RSSI" value={deviceStatus.RSSI ? `${deviceStatus.RSSI} dBm` : null} />
        <InfoCard label="Internet" value={deviceStatus.internet === "1" ? "Connected" : "Offline"} />
        <InfoCard label="Group" value={deviceStatus.GroupName} />
        <InfoCard label="Battery" value={batteryPct} />
        <InfoCard label="UPnP" value={deviceStatus.upnp_version} />
        <InfoCard label="Presets" value={deviceStatus.preset_key ? `${deviceStatus.preset_key} slots` : null} />
        <InfoCard label="EQ Support" value={deviceStatus.EQ_support === "1" ? "Yes" : "No"} />
      </div>

      {playerStatus && (
        <>
          <div className="divider" />
          <div className="section-heading">Playback State</div>
          <div className="info-grid">
            <InfoCard label="Source" value={getPlaybackModeName(playerStatus.mode)} />
            <InfoCard label="Status" value={playerStatus.status} />
            <InfoCard label="Volume" value={playerStatus.vol} />
            <InfoCard label="Muted" value={playerStatus.mute === "1" ? "Yes" : "No"} />
            <InfoCard label="Loop Mode" value={playerStatus.loop} />
            <InfoCard label="EQ Preset" value={playerStatus.eq} />
            <InfoCard
              label="Playlist"
              value={
                playerStatus.plicount
                  ? `${parseInt(playerStatus.plicurr ?? "0", 10) + 1} / ${playerStatus.plicount}`
                  : null
              }
            />
          </div>
        </>
      )}
    </div>
  );
}
