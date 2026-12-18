//! Uruchamianie serwisów Pythona dołączonych do aplikacji (resources/runtime).
//!
//! Każdy serwis to osobny proces `python -m uvicorn app:app` na losowym wolnym porcie
//! 127.0.0.1, we własnej grupie procesów (ptr-service tworzy procesy potomne joblib,
//! więc przy zamykaniu sygnał idzie do całej grupy). PID-y grup zapisujemy na dysku,
//! żeby po awarii aplikacji następne uruchomienie posprzątało osierocone procesy.

use std::collections::BTreeMap;
use std::fs::{self, File, OpenOptions};
use std::io::{Read, Write};
use std::net::{SocketAddr, TcpListener, TcpStream};
use std::os::unix::process::CommandExt;
use std::path::{Path, PathBuf};
use std::process::{Child, ChildStdin, Command, Stdio};
use std::time::{Duration, Instant};

use serde::Serialize;

/// Uruchamia uvicorn i pilnuje procesu aplikacji: stdin serwisu to rura, której drugi koniec
/// trzyma aplikacja. Gdy aplikacja zniknie (także zabita SIGKILL lub po awarii), system zamyka
/// rurę, read() zwraca EOF i serwis kończy całą swoją grupę procesów (z workerami joblib).
const BOOTSTRAP: &str = r#"
import os, signal, sys, threading

def _watch_parent():
    try:
        sys.stdin.buffer.read()
    finally:
        os.killpg(0, signal.SIGTERM)

threading.Thread(target=_watch_parent, daemon=True).start()
sys.argv = ["uvicorn"] + sys.argv[1:]
from uvicorn.main import main
main()
"#;

const HEALTH_TIMEOUT: Duration = Duration::from_secs(120);
const STOP_TIMEOUT: Duration = Duration::from_secs(5);

#[derive(Clone, Copy, PartialEq, Eq, Debug)]
pub enum Service {
    DataPlatform,
    PtrPlatform,
    Daqs,
    Ptr,
}

impl Service {
    pub fn dir_name(self) -> &'static str {
        match self {
            Service::DataPlatform => "data-platform-service",
            Service::PtrPlatform => "ptr-platform-service",
            Service::Daqs => "daqs-service",
            Service::Ptr => "ptr-service",
        }
    }
}

/// Adresy przekazywane do portalu jako `window.__APP_CONFIG__` (src/lib/runtime-config.ts).
#[derive(Serialize, Clone, Debug)]
#[serde(rename_all = "camelCase")]
pub struct ServiceUrls {
    pub data_platform_url: String,
    pub experiment_service_url: String,
    pub ptr_platform_url: String,
    pub ptr_service_url: String,
}

pub struct Paths {
    /// resources/runtime: python/ i services/
    pub runtime: PathBuf,
    /// bazy SQLite i plik z PID-ami
    pub data: PathBuf,
    pub logs: PathBuf,
}

struct Running {
    service: Service,
    port: u16,
    child: Child,
    /// Koniec rury pilnującej aplikacji (patrz BOOTSTRAP); zamknięcie = sygnał do zakończenia
    _parent_pipe: Option<ChildStdin>,
}

pub struct ServiceManager {
    paths: Paths,
    firebase_project_id: String,
    running: Vec<Running>,
}

impl ServiceManager {
    pub fn new(paths: Paths, firebase_project_id: String) -> Self {
        Self { paths, firebase_project_id, running: Vec::new() }
    }

    /// Tryb lokalny: obie platformy na SQLite w katalogu danych aplikacji oraz serwisy urządzenia.
    pub fn start_local(&mut self) -> Result<ServiceUrls, String> {
        self.cleanup_orphans();
        fs::create_dir_all(&self.paths.data).map_err(|e| format!("Cannot create data dir: {e}"))?;
        fs::create_dir_all(&self.paths.logs).map_err(|e| format!("Cannot create log dir: {e}"))?;

        let data_platform = self.spawn(Service::DataPlatform, |m, env| {
            env.insert("DATABASE_URL".into(), m.sqlite_url("data-platform.db"));
            env.insert("FIREBASE_PROJECT_ID".into(), m.firebase_project_id.clone());
        })?;
        let ptr_platform = self.spawn(Service::PtrPlatform, |m, env| {
            env.insert("DATABASE_URL".into(), m.sqlite_url("ptr-platform.db"));
            env.insert("FIREBASE_PROJECT_ID".into(), m.firebase_project_id.clone());
        })?;
        let daqs = self.spawn(Service::Daqs, |_, env| {
            env.insert("MEASUREMENT_SERVICE_URL".into(), local_url(data_platform));
        })?;
        let ptr = self.spawn(Service::Ptr, |_, env| {
            env.insert("PLATFORM_URL".into(), local_url(ptr_platform));
        })?;
        self.write_pids();

        self.wait_until_healthy()?;

        Ok(ServiceUrls {
            data_platform_url: local_url(data_platform),
            experiment_service_url: local_url(daqs),
            ptr_platform_url: local_url(ptr_platform),
            ptr_service_url: local_url(ptr),
        })
    }

    /// Tryb serwera: platformy działają na serwerze (settings.rs), lokalnie tylko serwis
    /// urządzenia i obliczeń, które wysyłają wyniki na serwer.
    pub fn start_remote(&mut self, data_platform_url: &str, ptr_platform_url: &str) -> Result<ServiceUrls, String> {
        self.cleanup_orphans();
        fs::create_dir_all(&self.paths.data).map_err(|e| format!("Cannot create data dir: {e}"))?;
        fs::create_dir_all(&self.paths.logs).map_err(|e| format!("Cannot create log dir: {e}"))?;

        let daqs = self.spawn(Service::Daqs, |_, env| {
            env.insert("MEASUREMENT_SERVICE_URL".into(), data_platform_url.to_string());
        })?;
        let ptr = self.spawn(Service::Ptr, |_, env| {
            env.insert("PLATFORM_URL".into(), ptr_platform_url.to_string());
        })?;
        self.write_pids();

        self.wait_until_healthy()?;

        Ok(ServiceUrls {
            data_platform_url: data_platform_url.to_string(),
            experiment_service_url: local_url(daqs),
            ptr_platform_url: ptr_platform_url.to_string(),
            ptr_service_url: local_url(ptr),
        })
    }

    pub fn stop_all(&mut self) {
        for r in &self.running {
            signal_group(r.child.id(), libc::SIGTERM);
        }
        let deadline = Instant::now() + STOP_TIMEOUT;
        for r in &mut self.running {
            while Instant::now() < deadline {
                if matches!(r.child.try_wait(), Ok(Some(_))) {
                    break;
                }
                std::thread::sleep(Duration::from_millis(100));
            }
            if !matches!(r.child.try_wait(), Ok(Some(_))) {
                log::warn!("{} did not stop in time, killing", r.service.dir_name());
                signal_group(r.child.id(), libc::SIGKILL);
                let _ = r.child.wait();
            }
        }
        self.running.clear();
        let _ = fs::remove_file(self.pid_file());
    }

    fn spawn(
        &mut self,
        service: Service,
        configure: impl FnOnce(&Self, &mut BTreeMap<String, String>),
    ) -> Result<u16, String> {
        let port = free_port()?;
        let service_dir = self.paths.runtime.join("services").join(service.dir_name());
        let python = self.paths.runtime.join("python/bin/python3");

        // Czyste środowisko: nic z powłoki dewelopera (np. DB_HOST z .env) nie przecieka do serwisu
        let mut env = BTreeMap::new();
        env.insert("PATH".into(), "/usr/bin:/bin:/usr/sbin:/sbin".into());
        env.insert("HOME".into(), std::env::var("HOME").unwrap_or_default());
        env.insert("TMPDIR".into(), std::env::temp_dir().to_string_lossy().into_owned());
        env.insert("LANG".into(), "en_US.UTF-8".into());
        env.insert("PYTHONPATH".into(), service_dir.join("lib").to_string_lossy().into_owned());
        env.insert("PYTHONNOUSERSITE".into(), "1".into());
        env.insert("PYTHONDONTWRITEBYTECODE".into(), "1".into());
        env.insert("PYTHONUNBUFFERED".into(), "1".into());
        configure(self, &mut env);

        let log_path = self.paths.logs.join(format!("{}.log", service.dir_name()));
        let log = OpenOptions::new()
            .create(true)
            .append(true)
            .open(&log_path)
            .map_err(|e| format!("Cannot open {}: {e}", log_path.display()))?;
        let log_err = log.try_clone().map_err(|e| e.to_string())?;

        let mut child = Command::new(&python)
            .args(["-c", BOOTSTRAP, "app:app", "--host", "127.0.0.1", "--port", &port.to_string(), "--no-access-log"])
            .current_dir(service_dir.join("app"))
            .env_clear()
            .envs(&env)
            .stdin(Stdio::piped())
            .stdout(log)
            .stderr(log_err)
            .process_group(0)
            .spawn()
            .map_err(|e| format!("Cannot start {}: {e}", service.dir_name()))?;

        log::info!("started {} pid={} port={}", service.dir_name(), child.id(), port);
        let parent_pipe = child.stdin.take();
        self.running.push(Running { service, port, child, _parent_pipe: parent_pipe });
        Ok(port)
    }

    fn wait_until_healthy(&mut self) -> Result<(), String> {
        let deadline = Instant::now() + HEALTH_TIMEOUT;
        let mut pending: Vec<usize> = (0..self.running.len()).collect();

        while !pending.is_empty() {
            let mut still_pending = Vec::new();
            for i in pending {
                let r = &mut self.running[i];
                if let Ok(Some(status)) = r.child.try_wait() {
                    return Err(format!(
                        "{} exited during startup ({status}). See {}",
                        r.service.dir_name(),
                        self.paths.logs.join(format!("{}.log", r.service.dir_name())).display()
                    ));
                }
                if health_ok(r.port) {
                    log::info!("{} is healthy", r.service.dir_name());
                } else {
                    still_pending.push(i);
                }
            }
            pending = still_pending;
            if pending.is_empty() {
                break;
            }
            if Instant::now() > deadline {
                let names: Vec<_> = pending.iter().map(|&i| self.running[i].service.dir_name()).collect();
                return Err(format!("Services did not start in time: {}", names.join(", ")));
            }
            std::thread::sleep(Duration::from_millis(250));
        }
        Ok(())
    }

    fn sqlite_url(&self, file: &str) -> String {
        format!("sqlite:///{}", self.paths.data.join(file).display())
    }

    fn pid_file(&self) -> PathBuf {
        self.paths.data.join("services.pid")
    }

    fn write_pids(&self) {
        let content: String = self.running.iter().map(|r| format!("{}\n", r.child.id())).collect();
        if let Err(e) = File::create(self.pid_file()).and_then(|mut f| f.write_all(content.as_bytes())) {
            log::warn!("cannot write pid file: {e}");
        }
    }

    /// Procesy z poprzedniego uruchomienia (np. po awarii aplikacji). Zabijamy tylko te,
    /// które nadal są naszym Pythonem, na wypadek gdyby system użył PID-u ponownie.
    fn cleanup_orphans(&self) {
        let Ok(content) = fs::read_to_string(self.pid_file()) else { return };
        let python = self.paths.runtime.join("python");
        for pid in content.lines().filter_map(|l| l.trim().parse::<u32>().ok()) {
            if process_command(pid).is_some_and(|cmd| cmd.contains(&*python.to_string_lossy())) {
                log::warn!("killing orphaned service process group {pid}");
                signal_group(pid, libc::SIGKILL);
            }
        }
        let _ = fs::remove_file(self.pid_file());
    }
}

impl Drop for ServiceManager {
    fn drop(&mut self) {
        self.stop_all();
    }
}

fn local_url(port: u16) -> String {
    format!("http://127.0.0.1:{port}")
}

fn free_port() -> Result<u16, String> {
    TcpListener::bind("127.0.0.1:0")
        .and_then(|l| l.local_addr())
        .map(|a| a.port())
        .map_err(|e| format!("Cannot find a free port: {e}"))
}

fn health_ok(port: u16) -> bool {
    let addr = SocketAddr::from(([127, 0, 0, 1], port));
    let Ok(mut stream) = TcpStream::connect_timeout(&addr, Duration::from_millis(300)) else {
        return false;
    };
    let _ = stream.set_read_timeout(Some(Duration::from_secs(2)));
    let request = "GET /health HTTP/1.1\r\nHost: 127.0.0.1\r\nConnection: close\r\n\r\n";
    if stream.write_all(request.as_bytes()).is_err() {
        return false;
    }
    let mut response = String::new();
    let _ = stream.read_to_string(&mut response);
    response.starts_with("HTTP/1.1 200")
}

fn signal_group(pgid: u32, signal: libc::c_int) {
    // process_group(0) przy starcie: PID procesu jest jednocześnie ID jego grupy
    unsafe {
        libc::killpg(pgid as libc::pid_t, signal);
    }
}

fn process_command(pid: u32) -> Option<String> {
    let output = Command::new("/bin/ps").args(["-p", &pid.to_string(), "-o", "command="]).output().ok()?;
    let cmd = String::from_utf8_lossy(&output.stdout).trim().to_string();
    (!cmd.is_empty()).then_some(cmd)
}

pub fn runtime_dir(resource_dir: &Path) -> PathBuf {
    resource_dir.join("runtime")
}
