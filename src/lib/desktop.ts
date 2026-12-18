import {invoke, isTauri} from "@tauri-apps/api/core";

// Komendy aplikacji desktopowej (src-tauri/src/lib.rs, settings.rs). W przeglądarce niedostępne.

export type AppSettings = {mode: "local"} | {mode: "server"; url: string};

export interface AppInfo {
    settings: AppSettings | null;
    dataDir: string;
}

export interface Probe {
    ok: boolean;
    error: string | null;
}

export interface ServerCheck {
    url: string;
    insecure: boolean;
    dataPlatform: Probe;
    ptrPlatform: Probe;
}

export const isDesktop = () => isTauri();

export const desktop = {
    getAppInfo: () => invoke<AppInfo>("get_app_info"),
    // błąd (np. zły adres) przychodzi jako string w odrzuconej obietnicy
    checkServer: (url: string) => invoke<ServerCheck>("check_server", {url}),
    completeSetup: (settings: AppSettings) => invoke<void>("complete_setup", {settings}),
    // zapisuje tryb i restartuje aplikację
    changeSettings: (settings: AppSettings) => invoke<void>("change_settings", {settings}),
};

export const errorMessage = (error: unknown) =>
    typeof error === "string" ? error : error instanceof Error ? error.message : String(error);
