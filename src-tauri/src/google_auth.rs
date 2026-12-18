//! Logowanie Google w aplikacji desktopowej.
//!
//! WKWebView nie obsługuje popupów `signInWithPopup` z Firebase, więc logujemy się tak,
//! jak Google zaleca dla aplikacji desktopowych ("OAuth 2.0 for installed apps"):
//!  1. przeglądarka systemowa otwiera stronę logowania Google (PKCE S256 + state),
//!  2. Google przekierowuje na http://127.0.0.1:<losowy port>, gdzie czeka ten moduł,
//!  3. kod autoryzacyjny wymieniamy na id_token,
//!  4. portal loguje się nim do Firebase: signInWithCredential(GoogleAuthProvider.credential(...)).
//!
//! Wymaga klienta OAuth typu "Desktop app" w projekcie Google Cloud powiązanym z Firebase
//! (GOOGLE_DESKTOP_CLIENT_ID / GOOGLE_DESKTOP_CLIENT_SECRET, wczytywane w build.rs).
//! Sekret klienta desktopowego nie jest poufny (Google traktuje go jako publiczny),
//! bezpieczeństwo zapewnia PKCE.

use std::io::{Read, Write};
use std::net::{TcpListener, TcpStream};
use std::sync::atomic::{AtomicU64, Ordering};
use std::time::{Duration, Instant};

use base64::Engine;
use base64::engine::general_purpose::URL_SAFE_NO_PAD;
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};
use tauri::{AppHandle, Manager};
use tauri_plugin_opener::OpenerExt;

const CLIENT_ID: Option<&str> = option_env!("GOOGLE_DESKTOP_CLIENT_ID");
const CLIENT_SECRET: Option<&str> = option_env!("GOOGLE_DESKTOP_CLIENT_SECRET");

const AUTH_URL: &str = "https://accounts.google.com/o/oauth2/v2/auth";
const TOKEN_URL: &str = "https://oauth2.googleapis.com/token";
const LOGIN_TIMEOUT: Duration = Duration::from_secs(300);

/// Kolejne kliknięcie "Zaloguj przez Google" przerywa poprzednią, porzuconą próbę
static ATTEMPT: AtomicU64 = AtomicU64::new(0);

/// Błąd, który portal traktuje jak anulowanie (bez komunikatu o błędzie)
const CANCELLED: &str = "cancelled";

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct GoogleTokens {
    id_token: String,
    access_token: String,
}

#[derive(Deserialize)]
struct TokenResponse {
    id_token: String,
    access_token: String,
}

#[tauri::command]
pub async fn google_sign_in(app: AppHandle) -> Result<GoogleTokens, String> {
    let attempt = ATTEMPT.fetch_add(1, Ordering::SeqCst) + 1;
    tauri::async_runtime::spawn_blocking(move || sign_in(&app, attempt))
        .await
        .map_err(|e| e.to_string())?
}

fn sign_in(app: &AppHandle, attempt: u64) -> Result<GoogleTokens, String> {
    let (Some(client_id), Some(client_secret)) = (CLIENT_ID, CLIENT_SECRET) else {
        return Err("Google sign-in is not configured in this build".into());
    };

    let verifier = random_token(32);
    let challenge = URL_SAFE_NO_PAD.encode(Sha256::digest(verifier.as_bytes()));
    let state = random_token(16);

    let listener = TcpListener::bind("127.0.0.1:0").map_err(|e| format!("Cannot start login listener: {e}"))?;
    listener.set_nonblocking(true).map_err(|e| e.to_string())?;
    let redirect_uri = format!("http://127.0.0.1:{}", listener.local_addr().map_err(|e| e.to_string())?.port());

    let url = format!(
        "{AUTH_URL}?client_id={}&redirect_uri={}&response_type=code&scope={}&code_challenge={challenge}\
         &code_challenge_method=S256&state={state}&prompt=select_account",
        encode(client_id),
        encode(&redirect_uri),
        encode("openid email profile"),
    );
    app.opener().open_url(url, None::<&str>).map_err(|e| format!("Cannot open browser: {e}"))?;

    let code = wait_for_code(&listener, &state, attempt)?;
    focus_main_window(app);

    let mut response = ureq::post(TOKEN_URL)
        .send_form([
            ("code", code.as_str()),
            ("client_id", client_id),
            ("client_secret", client_secret),
            ("redirect_uri", redirect_uri.as_str()),
            ("grant_type", "authorization_code"),
            ("code_verifier", verifier.as_str()),
        ])
        .map_err(|e| format!("Google token exchange failed: {e}"))?;
    let tokens: TokenResponse = response.body_mut().read_json().map_err(|e| format!("Invalid token response: {e}"))?;

    Ok(GoogleTokens { id_token: tokens.id_token, access_token: tokens.access_token })
}

/// Czeka na przekierowanie z Google na 127.0.0.1 i zwraca kod autoryzacyjny.
fn wait_for_code(listener: &TcpListener, expected_state: &str, attempt: u64) -> Result<String, String> {
    let deadline = Instant::now() + LOGIN_TIMEOUT;
    loop {
        if ATTEMPT.load(Ordering::SeqCst) != attempt {
            return Err(CANCELLED.into());
        }
        if Instant::now() > deadline {
            return Err(CANCELLED.into());
        }

        let mut stream = match listener.accept() {
            Ok((stream, _)) => stream,
            Err(e) if e.kind() == std::io::ErrorKind::WouldBlock => {
                std::thread::sleep(Duration::from_millis(200));
                continue;
            }
            Err(e) => return Err(format!("Login listener failed: {e}")),
        };
        let _ = stream.set_nonblocking(false);
        let _ = stream.set_read_timeout(Some(Duration::from_secs(5)));

        // np. /favicon.ico albo połączenie bez parametrów: odpowiadamy i czekamy dalej
        let Some(query) = read_request_query(&mut stream) else {
            respond(&mut stream, "404 Not Found", "");
            continue;
        };
        let param = |name: &str| {
            query.split('&').find_map(|pair| {
                let (key, value) = pair.split_once('=')?;
                (key == name).then(|| decode(value))
            })
        };

        if param("state").as_deref() != Some(expected_state) {
            respond(&mut stream, "400 Bad Request", &page("Sign-in failed", "Invalid login state. Please try again from DAQS."));
            continue;
        }
        if let Some(error) = param("error") {
            respond(&mut stream, "200 OK", &page("Sign-in cancelled", "You can close this tab and return to DAQS."));
            return Err(if error == "access_denied" { CANCELLED.into() } else { format!("Google sign-in error: {error}") });
        }
        if let Some(code) = param("code") {
            respond(&mut stream, "200 OK", &page("Signed in", "You can close this tab and return to DAQS."));
            return Ok(code);
        }
        respond(&mut stream, "400 Bad Request", "");
    }
}

/// Zwraca część zapytania z "GET /?a=b HTTP/1.1" dla ścieżki "/", inaczej None.
fn read_request_query(stream: &mut TcpStream) -> Option<String> {
    let mut buffer = [0u8; 8192];
    let mut len = 0;
    while len < buffer.len() {
        let n = stream.read(&mut buffer[len..]).ok()?;
        if n == 0 {
            break;
        }
        len += n;
        if buffer[..len].windows(4).any(|w| w == b"\r\n\r\n") {
            break;
        }
    }
    let request = String::from_utf8_lossy(&buffer[..len]);
    let target = request.lines().next()?.strip_prefix("GET ")?.split(' ').next()?;
    target.strip_prefix("/?").map(str::to_owned)
}

fn respond(stream: &mut TcpStream, status: &str, body: &str) {
    let response = format!(
        "HTTP/1.1 {status}\r\nContent-Type: text/html; charset=utf-8\r\nContent-Length: {}\r\nConnection: close\r\n\r\n{body}",
        body.len()
    );
    let _ = stream.write_all(response.as_bytes());
}

fn page(title: &str, message: &str) -> String {
    format!(
        "<!doctype html><html><head><meta charset=\"utf-8\"><title>DAQS – {title}</title>\
         <style>body{{font:16px -apple-system,sans-serif;display:flex;align-items:center;justify-content:center;\
         height:100vh;margin:0;text-align:center}}</style></head>\
         <body><div><h2>{title}</h2><p>{message}</p></div></body></html>"
    )
}

fn focus_main_window(app: &AppHandle) {
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.unminimize();
        let _ = window.set_focus();
    }
}

fn random_token(bytes: usize) -> String {
    let mut buffer = vec![0u8; bytes];
    getrandom::fill(&mut buffer).expect("system random generator unavailable");
    URL_SAFE_NO_PAD.encode(buffer)
}

fn encode(value: &str) -> String {
    value
        .bytes()
        .map(|b| match b {
            b'A'..=b'Z' | b'a'..=b'z' | b'0'..=b'9' | b'-' | b'_' | b'.' | b'~' => (b as char).to_string(),
            _ => format!("%{b:02X}"),
        })
        .collect()
}

fn decode(value: &str) -> String {
    let bytes = value.as_bytes();
    let mut out = Vec::with_capacity(bytes.len());
    let mut i = 0;
    while i < bytes.len() {
        match bytes[i] {
            b'+' => out.push(b' '),
            b'%' if i + 2 < bytes.len() => {
                let hex = std::str::from_utf8(&bytes[i + 1..i + 3]).ok().and_then(|h| u8::from_str_radix(h, 16).ok());
                match hex {
                    Some(b) => {
                        out.push(b);
                        i += 2;
                    }
                    None => out.push(b'%'),
                }
            }
            b => out.push(b),
        }
        i += 1;
    }
    String::from_utf8_lossy(&out).into_owned()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn decodes_query_values() {
        assert_eq!(decode("4%2F0Ab_x-y"), "4/0Ab_x-y");
        assert_eq!(decode("a+b%20c"), "a b c");
        assert_eq!(decode("100%"), "100%");
        assert_eq!(decode("%zz"), "%zz");
    }

    #[test]
    fn encodes_redirect_uri() {
        assert_eq!(encode("http://127.0.0.1:5000"), "http%3A%2F%2F127.0.0.1%3A5000");
        assert_eq!(encode("openid email"), "openid%20email");
    }

    #[test]
    fn pkce_challenge_is_base64url_sha256() {
        // SHA-256("abc") = ba7816bf8f01cfea... (FIPS 180-2), zapisane base64url bez '='
        assert_eq!(URL_SAFE_NO_PAD.encode(Sha256::digest(b"abc")), "ungWv48Bz-pBQUDeXa4iI7ADYaOWF3qctBD_YfIAFa0");
    }

    #[test]
    fn random_tokens_are_unique_and_url_safe() {
        let (a, b) = (random_token(32), random_token(32));
        assert_ne!(a, b);
        assert_eq!(a.len(), 43); // 32 bajty -> 43 znaki: wymagana długość weryfikatora PKCE to 43-128
        assert!(a.chars().all(|c| c.is_ascii_alphanumeric() || c == '-' || c == '_'));
    }

    fn redirect(port: u16, path: &str) -> String {
        let mut stream = TcpStream::connect(("127.0.0.1", port)).unwrap();
        write!(stream, "GET {path} HTTP/1.1\r\nHost: 127.0.0.1\r\n\r\n").unwrap();
        let mut response = String::new();
        let _ = stream.read_to_string(&mut response);
        response
    }

    // ATTEMPT jest globalny: równoległe testy przerywałyby sobie nawzajem oczekiwanie
    static LOOPBACK_TESTS: std::sync::Mutex<()> = std::sync::Mutex::new(());

    fn listen() -> (TcpListener, u16, u64) {
        let listener = TcpListener::bind("127.0.0.1:0").unwrap();
        listener.set_nonblocking(true).unwrap();
        let port = listener.local_addr().unwrap().port();
        let attempt = ATTEMPT.fetch_add(1, Ordering::SeqCst) + 1;
        (listener, port, attempt)
    }

    #[test]
    fn loopback_ignores_noise_and_wrong_state_then_returns_code() {
        let _guard = LOOPBACK_TESTS.lock().unwrap();
        let (listener, port, attempt) = listen();
        let waiter = std::thread::spawn(move || wait_for_code(&listener, "st4te", attempt));

        assert!(redirect(port, "/favicon.ico").starts_with("HTTP/1.1 404"));
        assert!(redirect(port, "/?state=evil&code=x").starts_with("HTTP/1.1 400"));
        assert!(redirect(port, "/?state=st4te&code=4%2F0Abc&scope=email").contains("Signed in"));

        assert_eq!(waiter.join().unwrap(), Ok("4/0Abc".to_string()));
    }

    #[test]
    fn loopback_reports_user_cancel() {
        let _guard = LOOPBACK_TESTS.lock().unwrap();
        let (listener, port, attempt) = listen();
        let waiter = std::thread::spawn(move || wait_for_code(&listener, "s", attempt));
        assert!(redirect(port, "/?state=s&error=access_denied").contains("cancelled"));
        assert_eq!(waiter.join().unwrap(), Err(CANCELLED.to_string()));
    }
}
