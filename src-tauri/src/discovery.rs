use std::{
    collections::HashMap,
    net::{IpAddr, Ipv4Addr, SocketAddr, UdpSocket},
    time::{Duration, Instant},
};

use reqwest::Client;
use tokio::task;

use crate::error::WiiMError;
use crate::models::{DiscoveredDevice, StatusExProbe};

const SSDP_ADDR: &str = "239.255.255.250";
const SSDP_PORT: u16 = 1900;

static SEARCH_TARGETS: &[&str] = &[
    "urn:schemas-upnp-org:device:MediaRenderer:1",
    "urn:schemas-upnp-org:device:MediaServer:1",
    "upnp:rootdevice",
    "ssdp:all",
];

/// Discover WiiM/LinkPlay devices via UPnP SSDP, then probe each with getStatusEx.
pub async fn discover_devices(
    scan_timeout: Duration,
    probe_timeout: Duration,
) -> Result<Vec<DiscoveredDevice>, WiiMError> {
    // Phase 1: SSDP — run on a blocking thread (raw UDP)
    let scan_ms = scan_timeout.as_millis() as u64;
    let found_ips = task::spawn_blocking(move || ssdp_search(scan_ms))
        .await
        .map_err(|e| WiiMError::Discovery(e.to_string()))??;

    if found_ips.is_empty() {
        return Ok(vec![]);
    }

    // Phase 2: Probe each IP concurrently
    let http = Client::builder()
        .danger_accept_invalid_certs(true)
        .timeout(probe_timeout)
        .build()
        .map_err(|e| WiiMError::Http(e.to_string()))?;

    let mut tasks = vec![];
    for (ip, location) in found_ips {
        let http = http.clone();
        tasks.push(task::spawn(async move {
            probe_device(http, ip, location).await
        }));
    }

    let mut devices = vec![];
    for t in tasks {
        if let Ok(Some(d)) = t.await {
            devices.push(d);
        }
    }

    Ok(devices)
}

/// Blocking SSDP M-SEARCH via raw UDP.
fn ssdp_search(timeout_ms: u64) -> Result<Vec<(String, String)>, WiiMError> {
    let socket = UdpSocket::bind(SocketAddr::new(IpAddr::V4(Ipv4Addr::UNSPECIFIED), 0))
        .map_err(|e| WiiMError::Discovery(format!("bind: {e}")))?;

    socket
        .set_read_timeout(Some(Duration::from_millis(200)))
        .map_err(|e| WiiMError::Discovery(e.to_string()))?;

    let dest: SocketAddr = format!("{SSDP_ADDR}:{SSDP_PORT}")
        .parse()
        .map_err(|e: std::net::AddrParseError| WiiMError::Discovery(e.to_string()))?;

    // Send M-SEARCH for each search target
    for st in SEARCH_TARGETS {
        let msg = format!(
            "M-SEARCH * HTTP/1.1\r\nHOST: {SSDP_ADDR}:{SSDP_PORT}\r\nMAN: \"ssdp:discover\"\r\nMX: 3\r\nST: {st}\r\n\r\n"
        );
        // Best-effort send — ignore individual send errors
        let _ = socket.send_to(msg.as_bytes(), dest);
    }

    let deadline = Instant::now() + Duration::from_millis(timeout_ms);
    let mut found: HashMap<String, String> = HashMap::new(); // ip -> location
    let mut buf = [0u8; 4096];

    loop {
        if Instant::now() >= deadline {
            break;
        }
        match socket.recv_from(&mut buf) {
            Ok((len, _)) => {
                let text = String::from_utf8_lossy(&buf[..len]);
                if let Some((ip, location)) = parse_ssdp_response(&text) {
                    found.entry(ip).or_insert(location);
                }
            }
            Err(ref e)
                if e.kind() == std::io::ErrorKind::WouldBlock
                    || e.kind() == std::io::ErrorKind::TimedOut =>
            {
                // Timeout on recv — just keep looping until deadline
            }
            Err(_) => break,
        }
    }

    Ok(found.into_iter().collect())
}

/// Extract IP + LOCATION from an SSDP response.
fn parse_ssdp_response(text: &str) -> Option<(String, String)> {
    let mut location = None;
    let mut ip = None;

    for line in text.lines() {
        let lower = line.to_ascii_lowercase();
        if lower.starts_with("location:") {
            let val = line[9..].trim();
            // Extract IP from URL: http(s)://<IP>/...
            if let Some(ip_str) = extract_ip_from_url(val) {
                location = Some(val.to_string());
                ip = Some(ip_str);
            }
        }
    }

    match (ip, location) {
        (Some(i), Some(l)) => Some((i, l)),
        _ => None,
    }
}

fn extract_ip_from_url(url: &str) -> Option<String> {
    // http(s)://<ip>[:<port>]/...
    let without_scheme = url
        .strip_prefix("https://")
        .or_else(|| url.strip_prefix("http://"))?;
    let host_part = without_scheme.split('/').next()?;
    let ip_str = host_part.split(':').next()?;
    // Validate it looks like an IPv4
    if ip_str.split('.').count() == 4 {
        Some(ip_str.to_string())
    } else {
        None
    }
}

/// Hit a single IP with HTTPS getStatusEx to confirm it's a WiiM/LinkPlay device.
async fn probe_device(http: Client, ip: String, location: String) -> Option<DiscoveredDevice> {
    let url = format!("https://{ip}/httpapi.asp?command=getStatusEx");
    let resp = http.get(&url).send().await.ok()?;
    let text = resp.text().await.ok()?;
    let probe: StatusExProbe = serde_json::from_str(&text).ok()?;

    // Must have either uuid or DeviceName to be considered a WiiM/LinkPlay device
    if probe.uuid.is_none() && probe.device_name.is_none() {
        return None;
    }

    let name = probe
        .device_name
        .clone()
        .or_else(|| probe.ssid.clone())
        .unwrap_or_else(|| ip.clone());

    Some(DiscoveredDevice {
        ip,
        name,
        mac: probe.mac.unwrap_or_default(),
        uuid: probe.uuid.unwrap_or_default(),
        firmware: probe.firmware.unwrap_or_default(),
        hardware: probe.hardware.unwrap_or_default(),
        group: probe.group.unwrap_or_else(|| "0".to_string()),
        location,
    })
}
