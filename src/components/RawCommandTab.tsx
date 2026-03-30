import { useState } from "react";

interface Props {
  onSend: (cmd: string) => Promise<string>;
}

const EXAMPLES = [
  "getStatusEx",
  "getPlayerStatus",
  "getMetaInfo",
  "getPresetInfo",
  "setPlayerCmd:onepause",
  "setPlayerCmd:next",
  "setPlayerCmd:prev",
  "setPlayerCmd:stop",
  "setPlayerCmd:vol:50",
  "setPlayerCmd:mute:1",
  "setPlayerCmd:mute:0",
  "wlanGetConnectState",
  "getNewAudioOutputHardwareMode",
  "multiroom:getSlaveList",
];

export default function RawCommandTab({ onSend }: Props) {
  const [cmd, setCmd] = useState("");
  const [output, setOutput] = useState<string>("");
  const [loading, setLoading] = useState(false);

  const send = async (command: string) => {
    if (!command.trim()) return;
    setLoading(true);
    setOutput("");
    try {
      const result = await onSend(command.trim());
      // Try to pretty-print JSON
      try {
        const parsed = JSON.parse(result);
        setOutput(JSON.stringify(parsed, null, 2));
      } catch {
        setOutput(result);
      }
    } catch (e) {
      setOutput(`Error: ${String(e)}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="section-heading">Raw API Command</div>

      <div className="raw-cmd-row">
        <input
          className="raw-input"
          type="text"
          placeholder="e.g. getPlayerStatus"
          value={cmd}
          onChange={e => setCmd(e.target.value)}
          onKeyDown={e => {
            if (e.key === "Enter") send(cmd);
          }}
        />
        <button
          className="btn btn-amber"
          onClick={() => send(cmd)}
          disabled={loading || !cmd.trim()}
        >
          {loading ? <div className="spinner" style={{ width: 12, height: 12, borderTopColor: "#0b0b0d" }} /> : "Send"}
        </button>
      </div>

      {output && (
        <div className="raw-output" style={{ marginTop: 10 }}>
          {output}
        </div>
      )}

      <div className="divider" />
      <div className="section-heading">Quick Commands</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
        {EXAMPLES.map(ex => (
          <button
            key={ex}
            className="btn btn-ghost"
            style={{ fontSize: 11, padding: "4px 10px", fontFamily: "var(--font-mono)" }}
            onClick={() => {
              setCmd(ex);
              send(ex);
            }}
          >
            {ex}
          </button>
        ))}
      </div>
    </div>
  );
}
