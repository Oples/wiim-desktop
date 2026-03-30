mod client;
mod commands;
mod discovery;
mod error;
mod models;

use client::WiiMClient;

/// Shared application state — holds the HTTP client.
pub struct AppState {
    pub client: WiiMClient,
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let client = WiiMClient::new().expect("Failed to build HTTP client");

    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .manage(AppState { client })
        .invoke_handler(tauri::generate_handler![
            // Discovery
            commands::discover_devices,
            // Status & Info
            commands::get_player_status,
            commands::get_device_status,
            commands::get_track_metadata,
            commands::get_presets,
            // Playback
            commands::cmd_resume,
            commands::cmd_pause,
            commands::cmd_toggle_pause,
            commands::cmd_stop,
            commands::cmd_next,
            commands::cmd_prev,
            commands::cmd_seek,
            commands::cmd_play_url,
            // Volume & Mute
            commands::set_volume,
            commands::cmd_mute,
            commands::cmd_unmute,
            // Loop
            commands::set_loop_mode,
            // Presets
            commands::play_preset,
            // Source
            commands::switch_source,
            // Multiroom
            commands::get_slave_list_raw,
            commands::join_group,
            commands::kick_slave,
            commands::ungroup_all,
            // Audio Output
            commands::get_audio_output_mode,
            commands::set_audio_output_mode,
            // Raw
            commands::send_raw_command,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
