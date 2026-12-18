//! Tryb pracy aplikacji wybierany w kreatorze przy pierwszym uruchomieniu (i później w ustawieniach).
//!
//! - `local`:  obie platformy (dane) działają na tym komputerze, na SQLite w katalogu danych aplikacji
//! - `server`: platformy działają na serwerze za reverse proxy pod jednym adresem; lokalnie startują
//!             tylko serwisy urządzenia (daqs-service) i obliczeń (ptr-service)
//!
//! Kontrakt z instalatorem serwera: pod adresem bazowym proxy wystawia
//!   <adres>/data-platform/...  -> data-platform-service
//!   <adres>/ptr-platform/...   -> ptr-platform-service
//! (prefiks jest obcinany przed przekazaniem żądania), oba z endpointem /health.

use std::fs;
use std::net::{IpAddr, Ipv4Addr};
use std::path::{Path, PathBuf};
use std::time::Duration;

use serde::{Deserialize, Serialize};
use tauri::Url;

pub const DATA_PLATFORM_PATH: &str = "data-platform";
pub const PTR_PLATFORM_PATH: &str = "ptr-platform";

const SETTINGS_FILE: &str = "settings.json";
const CHECK_TIMEOUT: Duration = Duration::from_secs(5);

#[derive(Serialize, Deserialize, Clone, Debug, PartialEq)]
#[serde(tag = "mode", rename_all = "camelCase")]
pub enum Settings {
    Local,
    Server { url: String },
}

pub fn settings_path(config_dir: &Path) -> PathBuf {
    config_dir.join(SETTINGS_FILE)
}

/// None = pierwsze uruchomienie (albo uszkodzony plik): pokazujemy kreator
pub fn load(config_dir: &Path) -> Option<Settings> {
    let text = fs::read_to_string(settings_path(config_dir)).ok()?;
    match serde_json::from_str::<Settings>(&text) {
        Ok(Settings::Server { url }) => normalize_server_url(&url).ok().map(|u| Settings::Server { url: u.url }),
        Ok(settings) => Some(settings),
        Err(e) => {
            log::warn!("ignoring invalid {SETTINGS_FILE}: {e}");
            None
        }
    }
}

pub fn save(config_dir: &Path, settings: &Settings) -> Result<(), String> {
    fs::create_dir_all(config_dir).map_err(|e| format!("Cannot create config dir: {e}"))?;
    let json = serde_json::to_string_pretty(settings).expect("Settings serializes");
    // zapis przez plik tymczasowy: przerwany zapis nie zostawi połowy pliku
    let tmp = config_dir.join(format!("{SETTINGS_FILE}.tmp"));
    fs::write(&tmp, json).map_err(|e| format!("Cannot save settings: {e}"))?;
    fs::rename(&tmp, settings_path(config_dir)).map_err(|e| format!("Cannot save settings: {e}"))
}

/// Sprawdza i ujednolica ustawienia przed zapisem (adres serwera bez końcowego '/')
pub fn validate(settings: Settings) -> Result<Settings, String> {
    match settings {
        Settings::Local => Ok(Settings::Local),
        Settings::Server { url } => Ok(Settings::Server { url: normalize_server_url(&url)?.url }),
    }
}

#[derive(Serialize, Debug, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct ServerUrl {
    pub url: String,
    /// http (bez szyfrowania): dozwolone tylko w sieci lokalnej, portal pokazuje ostrzeżenie
    pub insecure: bool,
}

pub fn normalize_server_url(input: &str) -> Result<ServerUrl, String> {
    let input = input.trim();
    if input.is_empty() {
        return Err("Enter the server address".into());
    }
    // samo "serwer.uczelnia.pl" traktujemy jak https://
    let with_scheme = if input.contains("://") { input.to_string() } else { format!("https://{input}") };
    let url = Url::parse(&with_scheme).map_err(|_| "This is not a valid address".to_string())?;

    let host = url.host_str().ok_or("The address has no host")?.to_string();
    if !url.username().is_empty() || url.password().is_some() {
        return Err("The address must not contain a user name or password".into());
    }
    if url.query().is_some() || url.fragment().is_some() {
        return Err("The address must not contain '?' or '#'".into());
    }

    let insecure = match url.scheme() {
        "https" => false,
        // Token logowania idzie w nagłówku każdego żądania: bez TLS tylko w sieci lokalnej
        "http" if is_local_host(&host) => true,
        "http" => return Err("Use https:// - plain http:// is allowed only for addresses in a local network".into()),
        other => return Err(format!("Unsupported protocol {other}://, use https://")),
    };

    let normalized = url.as_str().trim_end_matches('/').to_string();
    Ok(ServerUrl { url: normalized, insecure })
}

fn is_local_host(host: &str) -> bool {
    let host = host.trim_start_matches('[').trim_end_matches(']');
    if host == "localhost" || host.ends_with(".local") {
        return true;
    }
    match host.parse::<IpAddr>() {
        Ok(IpAddr::V4(ip)) => ip.is_loopback() || ip.is_private() || ip.is_link_local() || ip == Ipv4Addr::LOCALHOST,
        Ok(IpAddr::V6(ip)) => ip.is_loopback() || (ip.segments()[0] & 0xfe00) == 0xfc00,
        Err(_) => false,
    }
}

pub fn platform_url(server: &str, path: &str) -> String {
    format!("{server}/{path}")
}

#[derive(Serialize, Debug)]
#[serde(rename_all = "camelCase")]
pub struct ServerCheck {
    pub url: String,
    pub insecure: bool,
    pub data_platform: Probe,
    pub ptr_platform: Probe,
}

#[derive(Serialize, Debug)]
pub struct Probe {
    pub ok: bool,
    pub error: Option<String>,
}

impl From<Result<(), String>> for Probe {
    fn from(result: Result<(), String>) -> Self {
        match result {
            Ok(()) => Probe { ok: true, error: None },
            Err(e) => Probe { ok: false, error: Some(e) },
        }
    }
}

/// Test połączenia z kreatora: oba /health muszą odpowiedzieć 200
pub fn check_server(input: &str) -> Result<ServerCheck, String> {
    let ServerUrl { url, insecure } = normalize_server_url(input)?;
    let agent: ureq::Agent = ureq::Agent::config_builder()
        .timeout_global(Some(CHECK_TIMEOUT))
        .build()
        .into();
    let probe = |path: &str| -> Result<(), String> {
        let health = format!("{}/health", platform_url(&url, path));
        match agent.get(&health).call() {
            Ok(response) if response.status() == 200 => Ok(()),
            Ok(response) => Err(format!("HTTP {}", response.status())),
            Err(ureq::Error::StatusCode(code)) => Err(format!("HTTP {code}")),
            Err(e) => Err(e.to_string()),
        }
    };
    Ok(ServerCheck {
        data_platform: probe(DATA_PLATFORM_PATH).into(),
        ptr_platform: probe(PTR_PLATFORM_PATH).into(),
        url,
        insecure,
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    fn ok(input: &str) -> ServerUrl {
        normalize_server_url(input).unwrap()
    }

    #[test]
    fn normalizes_server_urls() {
        assert_eq!(ok("daqs.example.edu").url, "https://daqs.example.edu");
        assert_eq!(ok(" https://daqs.example.edu/ ").url, "https://daqs.example.edu");
        assert_eq!(ok("https://example.edu/daqs/").url, "https://example.edu/daqs");
        assert_eq!(ok("https://example.edu:8443").url, "https://example.edu:8443");
        assert!(!ok("https://example.edu").insecure);
    }

    #[test]
    fn allows_http_only_in_local_network() {
        for local in ["http://localhost:8080", "http://127.0.0.1", "http://192.168.1.20", "http://10.0.0.5", "http://lab.local"] {
            assert!(ok(local).insecure, "{local}");
        }
        for public in ["http://example.edu", "http://8.8.8.8", "ftp://example.edu"] {
            assert!(normalize_server_url(public).is_err(), "{public}");
        }
    }

    #[test]
    fn rejects_bad_urls() {
        for bad in ["", "   ", "https://", "https://user:pw@example.edu", "https://example.edu/?x=1", "https://example.edu/#a"] {
            assert!(normalize_server_url(bad).is_err(), "{bad}");
        }
    }

    #[test]
    fn settings_roundtrip_and_invalid_file() {
        let dir = std::env::temp_dir().join(format!("daqs-settings-test-{}", std::process::id()));
        let _ = fs::remove_dir_all(&dir);
        assert_eq!(load(&dir), None);

        let server = Settings::Server { url: "https://daqs.example.edu".into() };
        save(&dir, &server).unwrap();
        assert_eq!(load(&dir), Some(server));
        assert!(fs::read_to_string(settings_path(&dir)).unwrap().contains("\"mode\": \"server\""));

        save(&dir, &Settings::Local).unwrap();
        assert_eq!(load(&dir), Some(Settings::Local));

        fs::write(settings_path(&dir), "{broken").unwrap();
        assert_eq!(load(&dir), None);
        let _ = fs::remove_dir_all(&dir);
    }
}
