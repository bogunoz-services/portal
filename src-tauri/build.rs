// ID projektu Firebase trafia do binarki: lokalne platformy weryfikują nim tokeny.
// Źródło: zmienna VITE_FIREBASE_PROJECT_ID albo portal/.env (ta sama, której używa frontend).
fn main() {
    println!("cargo:rerun-if-env-changed=VITE_FIREBASE_PROJECT_ID");
    println!("cargo:rerun-if-changed=../.env");

    let project_id = env_or_dotenv("VITE_FIREBASE_PROJECT_ID").expect("VITE_FIREBASE_PROJECT_ID is not set (env or portal/.env)");
    println!("cargo:rustc-env=FIREBASE_PROJECT_ID={project_id}");

    // Klient OAuth "Desktop app" do logowania Google (src/google_auth.rs). Opcjonalny:
    // bez niego build przechodzi, a logowanie Google w aplikacji zgłasza brak konfiguracji.
    for key in ["GOOGLE_DESKTOP_CLIENT_ID", "GOOGLE_DESKTOP_CLIENT_SECRET"] {
        println!("cargo:rerun-if-env-changed={key}");
        if let Some(value) = env_or_dotenv(key) {
            println!("cargo:rustc-env={key}={value}");
        }
    }

    tauri_build::build()
}

/// Wartość ze zmiennej środowiskowej albo z portal/.env
fn env_or_dotenv(key: &str) -> Option<String> {
    std::env::var(key).ok().filter(|v| !v.is_empty()).or_else(|| {
        std::fs::read_to_string("../.env").ok()?.lines().find_map(|line| {
            let value = line.trim().strip_prefix(key)?.trim_start().strip_prefix('=')?;
            Some(value.trim().trim_matches('"').to_string()).filter(|v| !v.is_empty())
        })
    })
}
