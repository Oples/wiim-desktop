import { useState, useEffect } from "react";
import type { DeviceStatus } from "../types";
import { getSlaveListRaw } from "../api";

interface Props {
  ip: string;
  deviceStatus?: DeviceStatus;
  onUngroup: () => void;
}

interface SlaveInfo {
  name?: string;
  ip?: string;
  mac?: string;
  channel?: string;
  volume?: string;
}

export default function MultiroomTab({ ip, deviceStatus, onUngroup }: Props) {
  const [slaveListRaw, setSlaveListRaw] = useState<string>("");
  const [slaves, setSlaves] = useState<SlaveInfo[]>([]);
  const [loading, setLoading] = useState(false);

  const isMaster = deviceStatus?.group === "0" || !deviceStatus?.group;

  const fetchSlaves = async () => {
    setLoading(true);
    try {
      const raw = await getSlaveListRaw(ip);
      setSlaveListRaw(raw);
      // Try to parse it
      const parsed = JSON.parse(raw);
      const list = parsed.slave_list ?? parsed.slaves ?? [];
      setSlaves(
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        list.map((s: any) => ({
          name: s.name ?? s.DeviceName,
          ip: s.ip,
          mac: s.mac ?? s.MAC,
          channel: s.channel,
          volume: s.vol ?? s.volume,
        }))
      );
    } catch {
      setSlaves([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isMaster) fetchSlaves();
  }, [ip, isMaster]); // eslint-disable-line

  return (
    <div>
      <div className="section-heading">
        Multiroom / LinkPlay
        <span
          style={{
            marginLeft: 8,
            color:
              deviceStatus?.group === "1"
                ? "var(--blue)"
                : slaves.length > 0
                ? "var(--green)"
                : "var(--text-3)",
          }}
        >
          {deviceStatus?.group === "1"
            ? "Slave device"
            : slaves.length > 0
            ? `Master · ${slaves.length} slave(s)`
            : "Standalone"}
        </span>
      </div>

      {isMaster && (
        <>
          <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
            <button
              className="btn btn-ghost"
              onClick={fetchSlaves}
              disabled={loading}
            >
              {loading ? <><div className="spinner" style={{ width: 12, height: 12 }} /> Refreshing</> : "⟳ Refresh"}
            </button>
            {slaves.length > 0 && (
              <button className="btn btn-ghost" onClick={onUngroup}>
                ✕ Ungroup
              </button>
            )}
          </div>

          {slaves.length === 0 ? (
            <div style={{ color: "var(--text-3)", fontSize: 13 }}>
              No slaves in this group. Use the WiiM app to create multiroom groups,
              then come back here to monitor and control them.
            </div>
          ) : (
            <div className="slave-list">
              {slaves.map((s, i) => (
                <div key={i} className="slave-card">
                  <div
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: "50%",
                      background: "var(--green)",
                      boxShadow: "0 0 6px var(--green)",
                      flexShrink: 0,
                    }}
                  />
                  <div className="slave-card-info">
                    <div className="slave-card-name">{s.name || `Slave ${i + 1}`}</div>
                    <div className="slave-card-ip">{s.ip} · {s.mac}</div>
                  </div>
                  {s.volume !== undefined && (
                    <div
                      style={{
                        fontFamily: "var(--font-mono)",
                        fontSize: 12,
                        color: "var(--text-2)",
                      }}
                    >
                      Vol {s.volume}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {slaveListRaw && (
            <>
              <div className="divider" />
              <div className="section-heading">Raw Response</div>
              <div className="raw-output" style={{ fontSize: 10, color: "var(--text-3)" }}>
                {slaveListRaw}
              </div>
            </>
          )}
        </>
      )}

      {deviceStatus?.group === "1" && (
        <div
          style={{
            background: "var(--bg-2)",
            border: "1px solid var(--border)",
            borderRadius: "var(--radius)",
            padding: "14px 16px",
            color: "var(--text-2)",
            fontSize: 13,
          }}
        >
          This device is a <strong style={{ color: "var(--blue)" }}>slave</strong> in a
          multiroom group. Control is handled by the master device.
          {deviceStatus.GroupName && (
            <div style={{ marginTop: 6, color: "var(--text-3)", fontFamily: "var(--font-mono)", fontSize: 11 }}>
              Group: {deviceStatus.GroupName}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
