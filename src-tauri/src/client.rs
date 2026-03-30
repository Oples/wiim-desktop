use std::time::Duration;
use reqwest::Client;
use serde::de::DeserializeOwned;

use crate::models::*;
use crate::error::WiiMError;

/// WiiM HTTP API client.
/// Mirrors the C# WiiMClient behaviour — HTTPS with self-signed cert bypass.
pub struct WiiMClient {
    http: Client,
}

impl WiiMClient {
    /// Create a new client that accepts self-signed TLS certificates
    /// (WiiM devices use them by default).
    pub fn new() -> Result<Self, WiiMError> {
        let http = Client::builder()
            .danger_accept_invalid_certs(true)
            .timeout(Duration::from_secs(10))
            .build()
            .map_err(|e| WiiMError::Http(e.to_string()))?;
        Ok(Self { http })
    }

    fn build_url(ip: &str, command: &str) -> String {
        format!("https://{ip}/httpapi.asp?command={command}")
    }

    pub async fn get_raw(&self, ip: &str, command: &str) -> Result<String, WiiMError> {
        let url = Self::build_url(ip, command);
        let text = self
            .http
            .get(&url)
            .send()
            .await
            .map_err(|e| WiiMError::Http(e.to_string()))?
            .error_for_status()
            .map_err(|e| WiiMError::Http(e.to_string()))?
            .text()
            .await
            .map_err(|e| WiiMError::Http(e.to_string()))?;
        Ok(text)
    }

    pub async fn get_json<T: DeserializeOwned>(&self, ip: &str, command: &str) -> Result<T, WiiMError> {
        let raw = self.get_raw(ip, command).await?;
        serde_json::from_str(&raw).map_err(|e| WiiMError::Parse(format!("{e}: {raw}")))
    }

    // ─────────────────────────────────────────────
    //  Device Info (section 2.1)
    // ─────────────────────────────────────────────

    pub async fn get_device_status(&self, ip: &str) -> Result<DeviceStatus, WiiMError> {
        self.get_json(ip, "getStatusEx").await
    }

    // ─────────────────────────────────────────────
    //  Playback Control (section 2.3)
    // ─────────────────────────────────────────────

    pub async fn get_player_status(&self, ip: &str) -> Result<PlayerStatus, WiiMError> {
        self.get_json(ip, "getPlayerStatus").await
    }

    pub async fn play_url(&self, ip: &str, audio_url: &str) -> Result<String, WiiMError> {
        self.get_raw(ip, &format!("setPlayerCmd:play:{audio_url}")).await
    }

    pub async fn pause(&self, ip: &str) -> Result<String, WiiMError> {
        self.get_raw(ip, "setPlayerCmd:pause").await
    }

    pub async fn resume(&self, ip: &str) -> Result<String, WiiMError> {
        self.get_raw(ip, "setPlayerCmd:resume").await
    }

    pub async fn toggle_pause(&self, ip: &str) -> Result<String, WiiMError> {
        self.get_raw(ip, "setPlayerCmd:onepause").await
    }

    pub async fn previous(&self, ip: &str) -> Result<String, WiiMError> {
        self.get_raw(ip, "setPlayerCmd:prev").await
    }

    pub async fn next(&self, ip: &str) -> Result<String, WiiMError> {
        self.get_raw(ip, "setPlayerCmd:next").await
    }

    pub async fn seek(&self, ip: &str, position_seconds: i32) -> Result<String, WiiMError> {
        self.get_raw(ip, &format!("setPlayerCmd:seek:{position_seconds}")).await
    }

    pub async fn stop(&self, ip: &str) -> Result<String, WiiMError> {
        self.get_raw(ip, "setPlayerCmd:stop").await
    }

    pub async fn set_volume(&self, ip: &str, volume: i32) -> Result<String, WiiMError> {
        let vol = volume.clamp(0, 100);
        self.get_raw(ip, &format!("setPlayerCmd:vol:{vol}")).await
    }

    pub async fn mute(&self, ip: &str) -> Result<String, WiiMError> {
        self.get_raw(ip, "setPlayerCmd:mute:1").await
    }

    pub async fn unmute(&self, ip: &str) -> Result<String, WiiMError> {
        self.get_raw(ip, "setPlayerCmd:mute:0").await
    }

    // ─────────────────────────────────────────────
    //  Loop & Shuffle (section 2.4)
    // ─────────────────────────────────────────────

    pub async fn set_loop_mode(&self, ip: &str, mode: i32) -> Result<String, WiiMError> {
        self.get_raw(ip, &format!("setPlayerCmd:loopmode:{mode}")).await
    }

    // ─────────────────────────────────────────────
    //  Source Input (section 2.7)
    // ─────────────────────────────────────────────

    pub async fn switch_source(&self, ip: &str, mode: &str) -> Result<String, WiiMError> {
        self.get_raw(ip, &format!("setPlayerCmd:switchmode:{mode}")).await
    }

    // ─────────────────────────────────────────────
    //  Presets (section 2.8)
    // ─────────────────────────────────────────────

    pub async fn play_preset(&self, ip: &str, preset_number: i32) -> Result<String, WiiMError> {
        let n = preset_number.clamp(1, 12);
        self.get_raw(ip, &format!("MCUKeyShortClick:{n}")).await
    }

    pub async fn get_presets(&self, ip: &str) -> Result<PresetInfoResponse, WiiMError> {
        self.get_json(ip, "getPresetInfo").await
    }

    // ─────────────────────────────────────────────
    //  Track Metadata (section 2.9)
    // ─────────────────────────────────────────────

    pub async fn get_track_metadata(&self, ip: &str) -> Result<Option<TrackMetadata>, WiiMError> {
        let resp: MetaInfoResponse = self.get_json(ip, "getMetaInfo").await?;
        Ok(resp.meta_data)
    }

    // ─────────────────────────────────────────────
    //  Audio Output (section 2.10)
    // ─────────────────────────────────────────────

    pub async fn get_audio_output_mode(&self, ip: &str) -> Result<AudioOutputModeInfo, WiiMError> {
        self.get_json(ip, "getNewAudioOutputHardwareMode").await
    }

    pub async fn set_audio_output_mode(&self, ip: &str, mode: i32) -> Result<String, WiiMError> {
        self.get_raw(ip, &format!("setAudioOutputHardwareMode:{mode}")).await
    }

    // ─────────────────────────────────────────────
    //  Multiroom / LinkPlay
    // ─────────────────────────────────────────────

    pub async fn get_slave_list_raw(&self, ip: &str) -> Result<String, WiiMError> {
        self.get_raw(ip, "multiroom:getSlaveList").await
    }

    pub async fn join_group(
        &self,
        master_ip: &str,
        slave_ip: &str,
        slave_mac: &str,
    ) -> Result<String, WiiMError> {
        self.get_raw(
            master_ip,
            &format!("ConnectMasterAp:JoinGroupMaster:eth{slave_mac}:wifi{slave_ip}"),
        )
        .await
    }

    pub async fn kick_slave(&self, master_ip: &str, slave_ip: &str) -> Result<String, WiiMError> {
        self.get_raw(master_ip, &format!("multiroom:SlaveKickout:{slave_ip}")).await
    }

    pub async fn ungroup(&self, ip: &str) -> Result<String, WiiMError> {
        self.get_raw(ip, "multiroom:Ungroup").await
    }

    pub async fn set_slave_volume(
        &self,
        master_ip: &str,
        slave_ip: &str,
        volume: i32,
    ) -> Result<String, WiiMError> {
        let vol = volume.clamp(0, 100);
        self.get_raw(
            master_ip,
            &format!("setPlayerCmd:slave_vol:{slave_ip}:{vol}"),
        )
        .await
    }

    // ─────────────────────────────────────────────
    //  Raw / generic
    // ─────────────────────────────────────────────

    pub async fn send_raw_command(&self, ip: &str, command: &str) -> Result<String, WiiMError> {
        self.get_raw(ip, command).await
    }
}

/// Hex-encode a UTF-8 string per the WiiM API spec §1.3.
pub fn hex_encode(input: &str) -> String {
    input
        .as_bytes()
        .iter()
        .map(|b| format!("{b:02X}"))
        .collect()
}
