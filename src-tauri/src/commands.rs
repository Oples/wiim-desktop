use std::time::Duration;
use tauri::State;

use crate::client::WiiMClient;
use crate::discovery::discover_devices as do_discover;
use crate::error::WiiMError;
use crate::models::*;
use crate::AppState;

// ─────────────────────────────────────────────
//  Discovery
// ─────────────────────────────────────────────

#[tauri::command]
pub async fn discover_devices(
    scan_timeout_secs: Option<u64>,
    probe_timeout_secs: Option<u64>,
) -> Result<Vec<DiscoveredDevice>, WiiMError> {
    let scan = Duration::from_secs(scan_timeout_secs.unwrap_or(5));
    let probe = Duration::from_secs(probe_timeout_secs.unwrap_or(3));
    do_discover(scan, probe).await
}

// ─────────────────────────────────────────────
//  Status & Info
// ─────────────────────────────────────────────

#[tauri::command]
pub async fn get_player_status(
    ip: String,
    state: State<'_, AppState>,
) -> Result<PlayerStatus, WiiMError> {
    state.client.get_player_status(&ip).await
}

#[tauri::command]
pub async fn get_device_status(
    ip: String,
    state: State<'_, AppState>,
) -> Result<DeviceStatus, WiiMError> {
    state.client.get_device_status(&ip).await
}

#[tauri::command]
pub async fn get_track_metadata(
    ip: String,
    state: State<'_, AppState>,
) -> Result<Option<TrackMetadata>, WiiMError> {
    state.client.get_track_metadata(&ip).await
}

#[tauri::command]
pub async fn get_presets(
    ip: String,
    state: State<'_, AppState>,
) -> Result<PresetInfoResponse, WiiMError> {
    state.client.get_presets(&ip).await
}

// ─────────────────────────────────────────────
//  Playback Control
// ─────────────────────────────────────────────

#[tauri::command]
pub async fn cmd_resume(
    ip: String,
    state: State<'_, AppState>,
) -> Result<String, WiiMError> {
    state.client.resume(&ip).await
}

#[tauri::command]
pub async fn cmd_pause(
    ip: String,
    state: State<'_, AppState>,
) -> Result<String, WiiMError> {
    state.client.pause(&ip).await
}

#[tauri::command]
pub async fn cmd_toggle_pause(
    ip: String,
    state: State<'_, AppState>,
) -> Result<String, WiiMError> {
    state.client.toggle_pause(&ip).await
}

#[tauri::command]
pub async fn cmd_stop(
    ip: String,
    state: State<'_, AppState>,
) -> Result<String, WiiMError> {
    state.client.stop(&ip).await
}

#[tauri::command]
pub async fn cmd_next(
    ip: String,
    state: State<'_, AppState>,
) -> Result<String, WiiMError> {
    state.client.next(&ip).await
}

#[tauri::command]
pub async fn cmd_prev(
    ip: String,
    state: State<'_, AppState>,
) -> Result<String, WiiMError> {
    state.client.previous(&ip).await
}

#[tauri::command]
pub async fn cmd_seek(
    ip: String,
    position_seconds: i32,
    state: State<'_, AppState>,
) -> Result<String, WiiMError> {
    state.client.seek(&ip, position_seconds).await
}

#[tauri::command]
pub async fn cmd_play_url(
    ip: String,
    url: String,
    state: State<'_, AppState>,
) -> Result<String, WiiMError> {
    state.client.play_url(&ip, &url).await
}

// ─────────────────────────────────────────────
//  Volume & Mute
// ─────────────────────────────────────────────

#[tauri::command]
pub async fn set_volume(
    ip: String,
    volume: i32,
    state: State<'_, AppState>,
) -> Result<String, WiiMError> {
    state.client.set_volume(&ip, volume).await
}

#[tauri::command]
pub async fn cmd_mute(
    ip: String,
    state: State<'_, AppState>,
) -> Result<String, WiiMError> {
    state.client.mute(&ip).await
}

#[tauri::command]
pub async fn cmd_unmute(
    ip: String,
    state: State<'_, AppState>,
) -> Result<String, WiiMError> {
    state.client.unmute(&ip).await
}

// ─────────────────────────────────────────────
//  Loop Mode
// ─────────────────────────────────────────────

#[tauri::command]
pub async fn set_loop_mode(
    ip: String,
    mode: i32,
    state: State<'_, AppState>,
) -> Result<String, WiiMError> {
    state.client.set_loop_mode(&ip, mode).await
}

// ─────────────────────────────────────────────
//  Presets
// ─────────────────────────────────────────────

#[tauri::command]
pub async fn play_preset(
    ip: String,
    preset_number: i32,
    state: State<'_, AppState>,
) -> Result<String, WiiMError> {
    state.client.play_preset(&ip, preset_number).await
}

// ─────────────────────────────────────────────
//  Source Input
// ─────────────────────────────────────────────

#[tauri::command]
pub async fn switch_source(
    ip: String,
    source: String,
    state: State<'_, AppState>,
) -> Result<String, WiiMError> {
    state.client.switch_source(&ip, &source).await
}

// ─────────────────────────────────────────────
//  Multiroom
// ─────────────────────────────────────────────

#[tauri::command]
pub async fn get_slave_list_raw(
    ip: String,
    state: State<'_, AppState>,
) -> Result<String, WiiMError> {
    state.client.get_slave_list_raw(&ip).await
}

#[tauri::command]
pub async fn join_group(
    master_ip: String,
    slave_ip: String,
    slave_mac: String,
    state: State<'_, AppState>,
) -> Result<String, WiiMError> {
    state.client.join_group(&master_ip, &slave_ip, &slave_mac).await
}

#[tauri::command]
pub async fn kick_slave(
    master_ip: String,
    slave_ip: String,
    state: State<'_, AppState>,
) -> Result<String, WiiMError> {
    state.client.kick_slave(&master_ip, &slave_ip).await
}

#[tauri::command]
pub async fn ungroup_all(
    ip: String,
    state: State<'_, AppState>,
) -> Result<String, WiiMError> {
    state.client.ungroup(&ip).await
}

// ─────────────────────────────────────────────
//  Audio Output Mode (section 2.10)
// ─────────────────────────────────────────────

#[tauri::command]
pub async fn get_audio_output_mode(
    ip: String,
    state: State<'_, AppState>,
) -> Result<AudioOutputModeInfo, WiiMError> {
    state.client.get_audio_output_mode(&ip).await
}

#[tauri::command]
pub async fn set_audio_output_mode(
    ip: String,
    mode: i32,
    state: State<'_, AppState>,
) -> Result<String, WiiMError> {
    state.client.set_audio_output_mode(&ip, mode).await
}

// ─────────────────────────────────────────────
//  Raw Command
// ─────────────────────────────────────────────

#[tauri::command]
pub async fn send_raw_command(
    ip: String,
    command: String,
    state: State<'_, AppState>,
) -> Result<String, WiiMError> {
    state.client.send_raw_command(&ip, &command).await
}
