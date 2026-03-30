// ─────────────────────────────────────────────
//  Discovered device (from SSDP discovery)
// ─────────────────────────────────────────────
export interface DiscoveredDevice {
  ip: string;
  name: string;
  mac: string;
  uuid: string;
  firmware: string;
  hardware: string;
  group: string;
  location: string;
}

// ─────────────────────────────────────────────
//  Player Status
// ─────────────────────────────────────────────
export interface PlayerStatus {
  type?: string;
  ch?: string;
  mode?: string;
  loop?: string;
  eq?: string;
  status?: string;
  curpos?: string;
  offset_pts?: string;
  totlen?: string;
  alarmflag?: string;
  plicount?: string;
  plicurr?: string;
  vol?: string;
  mute?: string;
}

export type PlaybackStatus = "play" | "pause" | "stop" | "loading";

export function getPlaybackStatus(s?: PlayerStatus): PlaybackStatus {
  switch (s?.status?.toLowerCase()) {
    case "play": return "play";
    case "pause": return "pause";
    case "loading": return "loading";
    default: return "stop";
  }
}

export function getVolumeInt(s?: PlayerStatus): number {
  return parseInt(s?.vol ?? "0", 10) || 0;
}

export function isMuted(s?: PlayerStatus): boolean {
  return s?.mute === "1";
}

export function currentPositionSeconds(s?: PlayerStatus): number {
  return (parseInt(s?.curpos ?? "0", 10) || 0) / 1000;
}

export function totalLengthSeconds(s?: PlayerStatus): number {
  return (parseInt(s?.totlen ?? "0", 10) || 0) / 1000;
}

// ─────────────────────────────────────────────
//  Device Status
// ─────────────────────────────────────────────
export interface DeviceStatus {
  language?: string;
  ssid?: string;
  firmware?: string;
  build?: string;
  group?: string;
  internet?: string;
  uuid?: string;
  MAC?: string;
  BT_MAC?: string;
  hardware?: string;
  DeviceName?: string;
  GroupName?: string;
  battery?: string;
  battery_percent?: string;
  RSSI?: string;
  EQ_support?: string;
  preset_key?: string;
  upnp_version?: string;
}

// ─────────────────────────────────────────────
//  Track Metadata
// ─────────────────────────────────────────────
export interface TrackMetadata {
  album?: string;
  title?: string;
  artist?: string;
  albumArtUri?: string;
  sampleRate?: string;
  bitDepth?: string;
}

export interface MetaInfoResponse {
  metaData?: TrackMetadata;
}

// ─────────────────────────────────────────────
//  Presets
// ─────────────────────────────────────────────
export interface PresetItem {
  number: number;
  name?: string;
  url?: string;
  source?: string;
  picurl?: string;
}

export interface PresetInfoResponse {
  preset_num: number;
  preset_list?: PresetItem[];
}

// ─────────────────────────────────────────────
//  Enums
// ─────────────────────────────────────────────
export enum PlaybackMode {
  None = 0,
  AirPlay = 1,
  ThirdPartyDlna = 2,
  WiimuDefault = 10,
  UsbDisk = 11,
  TfCard = 16,
  SpotifyConnect = 31,
  TidalConnect = 32,
  AuxIn = 40,
  Bluetooth = 41,
  ExternalStorage = 42,
  OpticalIn = 43,
  Mirror = 50,
  VoiceMail = 60,
  Slave = 99,
}

export function getPlaybackModeName(mode?: string): string {
  const m = parseInt(mode ?? "0", 10);
  switch (m) {
    case PlaybackMode.AirPlay: return "AirPlay";
    case PlaybackMode.ThirdPartyDlna: return "DLNA";
    case PlaybackMode.WiimuDefault: return "Wi-Fi";
    case PlaybackMode.UsbDisk: return "USB";
    case PlaybackMode.TfCard: return "TF Card";
    case PlaybackMode.SpotifyConnect: return "Spotify";
    case PlaybackMode.TidalConnect: return "TIDAL";
    case PlaybackMode.AuxIn: return "Aux In";
    case PlaybackMode.Bluetooth: return "Bluetooth";
    case PlaybackMode.ExternalStorage: return "External";
    case PlaybackMode.OpticalIn: return "Optical";
    case PlaybackMode.Mirror: return "Mirror";
    case PlaybackMode.Slave: return "Multiroom";
    default: return "—";
  }
}

export enum LoopMode {
  LoopAll = 0,
  SingleLoop = 1,
  ShuffleLoop = 2,
  ShuffleNoLoop = 3,
  NoShuffleNoLoop = 4,
}

export type SourceInput = "line-in" | "bluetooth" | "optical" | "udisk" | "wifi";

// ─────────────────────────────────────────────
//  Audio Output Mode
// ─────────────────────────────────────────────
export interface AudioOutputModeInfo {
  /** 1 = SPDIF, 2 = AUX, 3 = COAX */
  hardware?: string;
  /** BT source output: 0 = disabled, 1 = active */
  source?: string;
  /** Audio cast output: 0 = disabled, 1 = active */
  audiocast?: string;
}

export enum AudioOutputHardwareMode {
  SPDIF = 1,
  AUX = 2,
  COAX = 3,
}

// ─────────────────────────────────────────────
//  App state helpers
// ─────────────────────────────────────────────
export interface DeviceState {
  device: DiscoveredDevice;
  playerStatus?: PlayerStatus;
  deviceStatus?: DeviceStatus;
  metadata?: TrackMetadata;
  presets?: PresetInfoResponse;
}

export function formatTime(seconds: number): string {
  if (!isFinite(seconds) || seconds < 0) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}
