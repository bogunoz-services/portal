mod google_auth;
mod services;
mod settings;

use std::sync::Mutex;

use serde::Serialize;
use tauri::{AppHandle, Manager, RunEvent, WebviewUrl, WebviewWindowBuilder};
use tauri_plugin_log::{Target, TargetKind};

use services::{Paths, ServiceManager, ServiceUrls};
use settings::Settings;

/// ID projektu Firebase do weryfikacji tokenów w lokalnych platformach (ustawiane w build.rs)
const FIREBASE_PROJECT_ID: &str = env!("FIREBASE_PROJECT_ID");

struct AppState {
    services: Mutex<Option<ServiceManager>>,
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let app = tauri::Builder::default()
        .plugin(
            tauri_plugin_log::Builder::default()
                .level(log::LevelFilter::Info)
                .targets([Target::new(TargetKind::Stdout), Target::new(TargetKind::LogDir { file_name: Some("app".into()) })])
                .build(),
        )
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_updater::Builder::new().build())
        .plugin(tauri_plugin_process::init())
        .invoke_handler(tauri::generate_handler![
            google_auth::google_sign_in,
            prepare_for_update,
            get_app_info,
            check_server,
            complete_setup,
            change_settings,
            reset_settings,
        ])
        .manage(AppState { services: Mutex::new(None) })
        .setup(|app| {
            let handle = app.handle().clone();
            match settings::load(&config_dir(&handle)?) {
                Some(settings) => start(handle, settings)?,
                None => open_setup_window(&handle)?,
            }
            Ok(())
        })
        .build(tauri::generate_context!())
        .expect("error while building tauri application");

    app.run(|handle, event| {
        if let RunEvent::Exit = event {
            stop_services(handle);
        }
    });
}

fn config_dir(handle: &AppHandle) -> tauri::Result<std::path::PathBuf> {
    handle.path().app_config_dir()
}

/// Ekran startowy, a w tle uruchomienie serwisów dla wybranego trybu
fn start(handle: AppHandle, settings: Settings) -> tauri::Result<()> {
    WebviewWindowBuilder::new(&handle, "splash", WebviewUrl::App("splash.html".into()))
        .title("DAQS")
        .inner_size(420.0, 280.0)
        .resizable(false)
        .center()
        .build()?;
    std::thread::spawn(move || start_services(handle, settings));
    Ok(())
}

/// Kreator pierwszego uruchomienia: ten sam bundle portalu, który zamiast aplikacji
/// renderuje kreator (src/features/setup), bo widzi flagę window.__APP_SETUP__
fn open_setup_window(handle: &AppHandle) -> tauri::Result<()> {
    WebviewWindowBuilder::new(handle, "setup", WebviewUrl::App("index.html".into()))
        .title("DAQS setup")
        .inner_size(760.0, 640.0)
        .resizable(false)
        .center()
        .initialization_script("window.__APP_SETUP__ = true;")
        .build()?;
    Ok(())
}

fn start_services(handle: AppHandle, settings: Settings) {
    let result = (|| -> Result<ServiceUrls, String> {
        let path = handle.path();
        let paths = Paths {
            runtime: services::runtime_dir(&path.resource_dir().map_err(|e| e.to_string())?),
            data: path.app_data_dir().map_err(|e| e.to_string())?,
            logs: path.app_log_dir().map_err(|e| e.to_string())?,
        };
        log::info!("mode: {settings:?}, runtime: {}, data: {}", paths.runtime.display(), paths.data.display());

        let mut manager = ServiceManager::new(paths, FIREBASE_PROJECT_ID.to_string());
        let result = match &settings {
            Settings::Local => manager.start_local(),
            Settings::Server { url } => manager.start_remote(
                &settings::platform_url(url, settings::DATA_PLATFORM_PATH),
                &settings::platform_url(url, settings::PTR_PLATFORM_PATH),
            ),
        };
        // Zapisujemy menedżera także przy błędzie: Exit zatrzyma to, co zdążyło wystartować
        *handle.state::<AppState>().services.lock().unwrap() = Some(manager);
        result
    })();

    match result {
        Ok(urls) => {
            if let Err(e) = open_main_window(&handle, &urls) {
                show_splash_error(&handle, &format!("Cannot open main window: {e}"));
                return;
            }
            if let Some(splash) = handle.get_webview_window("splash") {
                let _ = splash.close();
            }
        }
        Err(e) => {
            log::error!("{e}");
            show_splash_error(&handle, &e);
        }
    }
}

fn open_main_window(handle: &AppHandle, urls: &ServiceUrls) -> tauri::Result<()> {
    // runtime-config.ts czyta adresy z window.__APP_CONFIG__ przed pierwszym żądaniem
    let config = serde_json::to_string(urls).expect("ServiceUrls serializes");
    WebviewWindowBuilder::new(handle, "main", WebviewUrl::App("index.html".into()))
        .title("DAQS")
        .inner_size(1440.0, 900.0)
        .min_inner_size(1024.0, 700.0)
        .center()
        .initialization_script(format!("window.__APP_CONFIG__ = {config};"))
        .build()?;
    Ok(())
}

fn show_splash_error(handle: &AppHandle, message: &str) {
    let logs = handle.path().app_log_dir().map(|p| p.display().to_string()).unwrap_or_default();
    if let Some(splash) = handle.get_webview_window("splash") {
        let args = serde_json::to_string(&(message, logs)).unwrap_or_default();
        let _ = splash.eval(format!("window.showError && window.showError(...{args});"));
    }
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct AppInfo {
    settings: Option<Settings>,
    /// gdzie leżą dane w trybie lokalnym (pokazywane w kreatorze i ustawieniach)
    data_dir: String,
}

#[tauri::command]
fn get_app_info(handle: AppHandle) -> Result<AppInfo, String> {
    let config = config_dir(&handle).map_err(|e| e.to_string())?;
    let data = handle.path().app_data_dir().map_err(|e| e.to_string())?;
    Ok(AppInfo { settings: settings::load(&config), data_dir: data.display().to_string() })
}

/// Test połączenia z serwerem z kreatora/ustawień (w Rust: bez ograniczeń CORS i mixed content)
#[tauri::command]
async fn check_server(url: String) -> Result<settings::ServerCheck, String> {
    tauri::async_runtime::spawn_blocking(move || settings::check_server(&url))
        .await
        .map_err(|e| e.to_string())?
}

/// Koniec kreatora: zapis trybu, zamknięcie okna kreatora i normalny start aplikacji
#[tauri::command]
fn complete_setup(handle: AppHandle, settings: Settings) -> Result<(), String> {
    if handle.get_webview_window("main").is_some() || handle.get_webview_window("splash").is_some() {
        return Err("The application is already configured".into());
    }
    let settings = settings::validate(settings)?;
    settings::save(&config_dir(&handle).map_err(|e| e.to_string())?, &settings)?;
    log::info!("setup completed: {settings:?}");

    start(handle.clone(), settings).map_err(|e| e.to_string())?;
    if let Some(setup) = handle.get_webview_window("setup") {
        let _ = setup.close();
    }
    Ok(())
}

/// Zmiana trybu z ustawień aplikacji: zapis i restart (serwisy startują od nowa w nowym trybie)
#[tauri::command]
fn change_settings(handle: AppHandle, settings: Settings) -> Result<(), String> {
    let settings = settings::validate(settings)?;
    settings::save(&config_dir(&handle).map_err(|e| e.to_string())?, &settings)?;
    log::info!("settings changed: {settings:?}, restarting");
    stop_services(&handle);
    handle.restart();
}

/// Z ekranu błędu startu: usuwa zapisany tryb i uruchamia aplikację ponownie z kreatorem
#[tauri::command]
fn reset_settings(handle: AppHandle) -> Result<(), String> {
    let path = settings::settings_path(&config_dir(&handle).map_err(|e| e.to_string())?);
    if let Err(e) = std::fs::remove_file(&path) {
        if e.kind() != std::io::ErrorKind::NotFound {
            return Err(format!("Cannot remove settings: {e}"));
        }
    }
    log::info!("settings reset, restarting");
    stop_services(&handle);
    handle.restart();
}

/// Wywoływane przez portal po pobraniu aktualizacji, przed jej instalacją: instalator podmienia
/// pliki w DAQS.app (także Pythona i serwisy), więc serwisy nie mogą z nich wtedy korzystać.
#[tauri::command]
fn prepare_for_update(handle: AppHandle) {
    stop_services(&handle);
}

fn stop_services(handle: &AppHandle) {
    if let Some(mut manager) = handle.state::<AppState>().services.lock().unwrap().take() {
        log::info!("stopping services");
        manager.stop_all();
    }
}
