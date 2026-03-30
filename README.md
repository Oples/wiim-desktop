# WiiM Desktop

A native desktop controller for **WiiM** and **LinkPlay** audio devices, built with Tauri 2, React 18, TypeScript, and Rust.

This project is an independent, unofficial tool and is not affiliated with, endorsed by, or sponsored by WiiM. WiiM is a trademark of its respective owners. This software is provided for educational and personal use purposes only.

---

> **⚠️ Disclosure**
>
> This project was generated with [Claude.ai](https://claude.ai). It is provided as-is. I **will likely not maintain or update this project**. Pull requests are welcome, but please do not expect active support, bug fixes, or feature additions from me.
>
> Use this software at your own risk. It works for my setup — your mileage may vary.

---

## Screenshots

![](./docs/Screenshot_20260327_155423.avif)

---

## Features

|                          |                                                                       |
| ------------------------ | --------------------------------------------------------------------- |
| 🔍 **Auto-Discovery**    | UPnP/SSDP scan finds all WiiM/LinkPlay devices on your LAN            |
| 🎵 **Now Playing**       | Live track title, artist, album art, source badge, audio quality info |
| ⏯ **Playback Controls** | Play/pause, stop, prev/next, seek bar, loop & shuffle modes           |
| 🔊 **Volume**            | Per-device volume slider, mute toggle                                 |
| 🎚 **Presets**           | View and trigger all 12 preset slots                                  |
| 📥 **Input Sources**     | Switch between Wi-Fi, Bluetooth, Aux, Optical, USB                    |
| 📤 **Audio Output**      | Select SPDIF, AUX, or COAX hardware output mode                       |
| 📡 **Multiroom**         | View LinkPlay group, slave list, ungroup                              |
| 🖥 **Device Info**       | Full firmware, hardware, and network details                          |
| 🔧 **Raw Console**       | Send any `httpapi.asp` command and inspect the JSON response          |

---

## Prerequisites

| Tool    | Version | Install            |
| ------- | ------- | ------------------ |
| Rust    | ≥ 1.77  | https://rustup.rs  |
| Node.js | ≥ 20    | https://nodejs.org |

**Linux only** — additional system dependencies:

```bash
sudo apt update
sudo apt install \
  libwebkit2gtk-4.1-dev \
  libgtk-3-dev \
  libayatana-appindicator3-dev \
  librsvg2-dev
```

---

## Getting Started

```bash
# 1. Install JS dependencies
npm install

# 2. Run in dev mode (hot-reload frontend + Rust backend)
npm run tauri dev

# 3. Build a release binary for your current platform
npm run tauri build
```

The built binary/installer will appear in `src-tauri/target/release/bundle/`.

---

## Project Structure

```
wiim-desktop/
├── .github/workflows/
│   └── build.yml               # CI: builds for macOS, Linux, Windows
│
├── src/                        # React + TypeScript frontend
│   ├── main.tsx
│   ├── App.tsx                 # Root component, global state, polling loop
│   ├── styles.css              # Global dark hi-fi stylesheet
│   ├── types.ts                # TypeScript types mirroring the WiiM C# models
│   ├── api.ts                  # Tauri invoke() wrappers
│   └── components/
│       ├── Sidebar.tsx         # Device list + scan button
│       ├── NowPlaying.tsx      # Album art, track info, controls
│       ├── TabPanel.tsx        # Tab host
│       ├── PresetsTab.tsx      # Preset grid (up to 12 slots)
│       ├── DeviceInfoTab.tsx   # Device + playback info cards
│       ├── SourcesTab.tsx      # Input source + audio output selector
│       ├── MultiroomTab.tsx    # Multiroom / LinkPlay group view
│       └── RawCommandTab.tsx   # Raw httpapi.asp console
│
└── src-tauri/                  # Rust / Tauri 2 backend
    ├── Cargo.toml
    ├── build.rs
    ├── tauri.conf.json
    ├── capabilities/
    │   └── default.json
    └── src/
        ├── main.rs             # Desktop entry point
        ├── lib.rs              # Tauri builder, managed state, command registration
        ├── models.rs           # Serde structs matching the WiiM JSON API
        ├── error.rs            # WiiMError type + Serialize impl for Tauri
        ├── client.rs           # WiiMClient (reqwest, self-signed TLS bypass)
        ├── discovery.rs        # UPnP/SSDP M-SEARCH → parallel HTTPS probe
        └── commands.rs         # All #[tauri::command] functions
```

---

## API Coverage

All commands from the WiiM HTTP API v1.2 that are relevant to a desktop controller are implemented:

| Section            | Commands                                                              |
| ------------------ | --------------------------------------------------------------------- |
| 2.1 Device Info    | `getStatusEx`                                                         |
| 2.2 Network        | `wlanGetConnectState`                                                 |
| 2.3 Playback       | play, pause, resume, toggle, stop, next, prev, seek, vol, mute/unmute |
| 2.4 Loop / Shuffle | `setPlayerCmd:loopmode`                                               |
| 2.7 Source Input   | `setPlayerCmd:switchmode`                                             |
| 2.8 Presets        | `MCUKeyShortClick`, `getPresetInfo`                                   |
| 2.9 Track Metadata | `getMetaInfo`                                                         |
| 2.10 Audio Output  | `getNewAudioOutputHardwareMode`, `setAudioOutputHardwareMode`         |
| Multiroom          | `getSlaveList`, `JoinGroupMaster`, `SlaveKickout`, `Ungroup`          |
| Raw                | Any `httpapi.asp?command=…` string                                    |

---

## Architecture Notes

- The Rust backend holds a single `WiiMClient` (built with `reqwest` + `danger_accept_invalid_certs(true)`) in Tauri managed state — WiiM devices use self-signed TLS certificates
- Discovery runs SSDP M-SEARCH on a `tokio::task::spawn_blocking` thread (raw UDP socket), then probes each responding IP concurrently with async HTTPS calls to `getStatusEx`
- The React frontend polls `getPlayerStatus` and `getMetaInfo` every 2 seconds while a device is selected
- All Tauri commands return `Result<T, WiiMError>` — errors serialize to strings and surface in the UI status bar

---

## Adding New Commands

1. Add the method to `src-tauri/src/client.rs`
2. Add a `#[tauri::command]` function in `src-tauri/src/commands.rs`
3. Register it in the `tauri::generate_handler![]` macro in `src-tauri/src/lib.rs`
4. Add the `invoke()` wrapper in `src/api.ts`
5. Call it from a React component

---

## License

Do whatever you want with it. No warranty. No support. It was made with AI and I probably won't touch it again.
