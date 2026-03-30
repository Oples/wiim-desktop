use serde::{Deserialize, Serialize};

// ─────────────────────────────────────────────
//  Discovery
// ─────────────────────────────────────────────

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DiscoveredDevice {
    pub ip: String,
    pub name: String,
    pub mac: String,
    pub uuid: String,
    pub firmware: String,
    pub hardware: String,
    pub group: String,
    pub location: String,
}

// Raw getStatusEx fields needed for discovery probe
#[derive(Debug, Clone, Deserialize)]
pub struct StatusExProbe {
    pub uuid: Option<String>,
    #[serde(rename = "DeviceName")]
    pub device_name: Option<String>,
    pub ssid: Option<String>,
    #[serde(rename = "MAC")]
    pub mac: Option<String>,
    pub firmware: Option<String>,
    pub hardware: Option<String>,
    pub group: Option<String>,
}

// ─────────────────────────────────────────────
//  Player Status
// ─────────────────────────────────────────────

#[derive(Debug, Clone, Serialize, Deserialize, Default)]
pub struct PlayerStatus {
    #[serde(rename = "type")]
    pub device_type: Option<String>,
    pub ch: Option<String>,
    pub mode: Option<String>,
    #[serde(rename = "loop")]
    pub loop_mode: Option<String>,
    pub eq: Option<String>,
    pub status: Option<String>,
    pub curpos: Option<String>,
    pub offset_pts: Option<String>,
    pub totlen: Option<String>,
    pub alarmflag: Option<String>,
    pub plicount: Option<String>,
    pub plicurr: Option<String>,
    pub vol: Option<String>,
    pub mute: Option<String>,
}

// ─────────────────────────────────────────────
//  Device Status
// ─────────────────────────────────────────────

#[derive(Debug, Clone, Serialize, Deserialize, Default)]
pub struct DeviceStatus {
    pub language: Option<String>,
    pub ssid: Option<String>,
    #[serde(rename = "hideSSID")]
    pub hide_ssid: Option<String>,
    pub firmware: Option<String>,
    pub build: Option<String>,
    pub project: Option<String>,
    pub group: Option<String>,
    pub internet: Option<String>,
    pub uuid: Option<String>,
    #[serde(rename = "MAC")]
    pub mac: Option<String>,
    #[serde(rename = "BT_MAC")]
    pub bt_mac: Option<String>,
    #[serde(rename = "AP_MAC")]
    pub ap_mac: Option<String>,
    #[serde(rename = "ETH_MAC")]
    pub eth_mac: Option<String>,
    pub hardware: Option<String>,
    #[serde(rename = "DeviceName")]
    pub device_name: Option<String>,
    #[serde(rename = "GroupName")]
    pub group_name: Option<String>,
    pub battery: Option<String>,
    pub battery_percent: Option<String>,
    #[serde(rename = "RSSI")]
    pub rssi: Option<String>,
    #[serde(rename = "EQ_support")]
    pub eq_support: Option<String>,
    pub preset_key: Option<String>,
    pub upnp_version: Option<String>,
    pub upnp_uuid: Option<String>,
    pub communication_port: Option<String>,
    pub netstat: Option<String>,
    pub essid: Option<String>,
    pub apcli0: Option<String>,
    pub eth0: Option<String>,
    #[serde(rename = "VersionUpdate")]
    pub version_update: Option<String>,
    #[serde(rename = "NewVer")]
    pub new_ver: Option<String>,
    pub mcu_ver: Option<String>,
    pub mcu_ver_new: Option<String>,
    #[serde(rename = "BSSID")]
    pub bssid: Option<String>,
    pub securemode: Option<String>,
    pub volume_control: Option<String>,
    #[serde(rename = "FW_Release_version")]
    pub fw_release_version: Option<String>,
    #[serde(rename = "Release")]
    pub release: Option<String>,
    pub wmrm_version: Option<String>,
    #[serde(rename = "power_mode")]
    pub power_mode: Option<String>,
    pub privacy_mode: Option<String>,
    pub security: Option<String>,
    pub priv_prj: Option<String>,
    pub ra0: Option<String>,
    pub temp_uuid: Option<String>,
}

// ─────────────────────────────────────────────
//  Track Metadata
// ─────────────────────────────────────────────

#[derive(Debug, Clone, Serialize, Deserialize, Default)]
pub struct TrackMetadata {
    pub album: Option<String>,
    pub title: Option<String>,
    pub artist: Option<String>,
    // Note: the C# model has trailing spaces in some JSON keys — handle both
    #[serde(rename = "albumArtUri", alias = "albumArtURI")]
    pub album_art_uri: Option<String>,
    #[serde(rename = "sampleRate", alias = "sampleRate")]
    pub sample_rate: Option<String>,
    #[serde(rename = "bitDepth")]
    pub bit_depth: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct MetaInfoResponse {
    #[serde(rename = "metaData")]
    pub meta_data: Option<TrackMetadata>,
}

// ─────────────────────────────────────────────
//  Presets
// ─────────────────────────────────────────────

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PresetItem {
    pub number: i32,
    pub name: Option<String>,
    pub url: Option<String>,
    pub source: Option<String>,
    pub picurl: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PresetInfoResponse {
    pub preset_num: i32,
    pub preset_list: Option<Vec<PresetItem>>,
}

// ─────────────────────────────────────────────
//  Generic / simple responses
// ─────────────────────────────────────────────

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct StatusResponse {
    pub status: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct EqStatResponse {
    #[serde(rename = "EQStat")]
    pub eq_stat: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AudioOutputModeInfo {
    pub hardware: Option<String>,
    pub source: Option<String>,
    pub audiocast: Option<String>,
}
