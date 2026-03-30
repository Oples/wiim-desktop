import { invoke } from "@tauri-apps/api/core";
import type {
  DiscoveredDevice,
  PlayerStatus,
  DeviceStatus,
  TrackMetadata,
  PresetInfoResponse,
  AudioOutputModeInfo,
} from "./types";

// ─────────────────────────────────────────────
//  Discovery
// ─────────────────────────────────────────────
export async function discoverDevices(
  scanTimeoutSecs = 5,
  probeTimeoutSecs = 3
): Promise<DiscoveredDevice[]> {
  return invoke("discover_devices", {
    scanTimeoutSecs,
    probeTimeoutSecs,
  });
}

// ─────────────────────────────────────────────
//  Status & Info
// ─────────────────────────────────────────────
export async function getPlayerStatus(ip: string): Promise<PlayerStatus> {
  return invoke("get_player_status", { ip });
}

export async function getDeviceStatus(ip: string): Promise<DeviceStatus> {
  return invoke("get_device_status", { ip });
}

export async function getTrackMetadata(ip: string): Promise<TrackMetadata | null> {
  return invoke("get_track_metadata", { ip });
}

export async function getPresets(ip: string): Promise<PresetInfoResponse> {
  return invoke("get_presets", { ip });
}

// ─────────────────────────────────────────────
//  Playback Control
// ─────────────────────────────────────────────
export async function cmdPlay(ip: string): Promise<string> {
  return invoke("cmd_resume", { ip });
}

export async function cmdPause(ip: string): Promise<string> {
  return invoke("cmd_pause", { ip });
}

export async function cmdTogglePause(ip: string): Promise<string> {
  return invoke("cmd_toggle_pause", { ip });
}

export async function cmdStop(ip: string): Promise<string> {
  return invoke("cmd_stop", { ip });
}

export async function cmdNext(ip: string): Promise<string> {
  return invoke("cmd_next", { ip });
}

export async function cmdPrev(ip: string): Promise<string> {
  return invoke("cmd_prev", { ip });
}

export async function cmdSeek(ip: string, positionSeconds: number): Promise<string> {
  return invoke("cmd_seek", { ip, positionSeconds });
}

export async function cmdPlayUrl(ip: string, url: string): Promise<string> {
  return invoke("cmd_play_url", { ip, url });
}

// ─────────────────────────────────────────────
//  Volume & Mute
// ─────────────────────────────────────────────
export async function setVolume(ip: string, volume: number): Promise<string> {
  return invoke("set_volume", { ip, volume });
}

export async function cmdMute(ip: string): Promise<string> {
  return invoke("cmd_mute", { ip });
}

export async function cmdUnmute(ip: string): Promise<string> {
  return invoke("cmd_unmute", { ip });
}

// ─────────────────────────────────────────────
//  Loop Mode
// ─────────────────────────────────────────────
export async function setLoopMode(ip: string, mode: number): Promise<string> {
  return invoke("set_loop_mode", { ip, mode });
}

// ─────────────────────────────────────────────
//  Presets
// ─────────────────────────────────────────────
export async function playPreset(ip: string, presetNumber: number): Promise<string> {
  return invoke("play_preset", { ip, presetNumber });
}

// ─────────────────────────────────────────────
//  Source Input
// ─────────────────────────────────────────────
export async function switchSource(ip: string, source: string): Promise<string> {
  return invoke("switch_source", { ip, source });
}

// ─────────────────────────────────────────────
//  Multiroom
// ─────────────────────────────────────────────
export async function joinGroup(
  masterIp: string,
  slaveIp: string,
  slaveMac: string
): Promise<string> {
  return invoke("join_group", { masterIp, slaveIp, slaveMac });
}

export async function kickSlave(masterIp: string, slaveIp: string): Promise<string> {
  return invoke("kick_slave", { masterIp, slaveIp });
}

export async function ungroupAll(ip: string): Promise<string> {
  return invoke("ungroup_all", { ip });
}

export async function getSlaveListRaw(ip: string): Promise<string> {
  return invoke("get_slave_list_raw", { ip });
}

// ─────────────────────────────────────────────
//  Audio Output Mode
// ─────────────────────────────────────────────
export async function getAudioOutputMode(ip: string): Promise<AudioOutputModeInfo> {
  return invoke("get_audio_output_mode", { ip });
}

export async function setAudioOutputMode(ip: string, mode: number): Promise<string> {
  return invoke("set_audio_output_mode", { ip, mode });
}

// ─────────────────────────────────────────────
//  Raw command
// ─────────────────────────────────────────────
export async function sendRawCommand(ip: string, command: string): Promise<string> {
  return invoke("send_raw_command", { ip, command });
}
