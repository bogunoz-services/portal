import {action, makeObservable, observable} from "mobx";
import {invoke, isTauri} from "@tauri-apps/api/core";
import {getVersion} from "@tauri-apps/api/app";
import {check, type Update} from "@tauri-apps/plugin-updater";
import {relaunch} from "@tauri-apps/plugin-process";
import {notify} from "@/lib/notify.ts";
import {en} from "@/text/en.ts";
import {notificationStore} from "@/stores/notification-store.ts";

// Aktualizacje aplikacji desktopowej (Tauri). Źródło: latest.json w wydaniach GitHub repo
// bogunoz-services/platform (src-tauri/tauri.conf.json -> plugins.updater). Changelog to pole
// "notes" z latest.json, które skrypt wydania bierze z pliku z opisem zmian.
//
// Przepływ: sprawdzenie przy starcie i co 6 h -> wpis w panelu powiadomień (+ toast) ->
// kliknięcie otwiera okno z changelogiem -> "Install and restart" pobiera paczkę, zatrzymuje
// serwisy (prepare_for_update), instaluje i uruchamia aplikację ponownie.

const CHECK_INTERVAL_MS = 6 * 60 * 60 * 1000;
const NOTIFICATION_ID = "app-update";

export type UpdateStatus = "idle" | "checking" | "available" | "downloading" | "installing" | "error";

export interface UpdateInfo {
    version: string;
    currentVersion: string;
    date: Date | null;
    notes: string;
}

export interface UpdateStoreInterface {
    isSupported: () => boolean;
    getStatus: () => UpdateStatus;
    getUpdate: () => UpdateInfo | null;
    getCurrentVersion: () => string | null;
    // 0-100 albo null, gdy serwer nie podał rozmiaru
    getProgress: () => number | null;
    isDialogOpen: () => boolean;
    setDialogOpen: (open: boolean) => void;
    install: () => Promise<void>;
}

class UpdateStore implements UpdateStoreInterface {
    _status: UpdateStatus = "idle";
    _info: UpdateInfo | null = null;
    _currentVersion: string | null = null;
    _downloaded = 0;
    _total: number | null = null;
    _dialogOpen = false;
    // obiekt Update z Rust (zasób); nie musi być obserwowalny
    private update: Update | null = null;

    constructor() {
        makeObservable(this, {
            _status: observable,
            _info: observable,
            _currentVersion: observable,
            _downloaded: observable,
            _total: observable,
            _dialogOpen: observable,
            _setStatus: action,
            _setAvailable: action,
            _setCurrentVersion: action,
            _setProgress: action,
            setDialogOpen: action,
        });
    }

    isSupported = () => isTauri();
    getStatus = () => this._status;
    getUpdate = () => this._info;
    getCurrentVersion = () => this._currentVersion;
    isDialogOpen = () => this._dialogOpen;

    getProgress = () => (this._total ? Math.min(100, Math.round((this._downloaded / this._total) * 100)) : null);

    setDialogOpen = (open: boolean) => {
        // w trakcie instalacji okno musi zostać otwarte (pokazuje postęp)
        if (!open && (this._status === "downloading" || this._status === "installing")) {
            return;
        }
        this._dialogOpen = open;
    };

    _setStatus = (status: UpdateStatus) => (this._status = status);
    _setCurrentVersion = (version: string) => (this._currentVersion = version);
    _setProgress = (downloaded: number, total: number | null) => {
        this._downloaded = downloaded;
        this._total = total;
    };
    _setAvailable = (info: UpdateInfo) => {
        this._info = info;
        this._status = "available";
    };

    // Zwraca funkcję zatrzymującą cykliczne sprawdzanie (do useEffect)
    start = (): (() => void) => {
        if (!this.isSupported()) {
            return () => {};
        }
        getVersion().then(this._setCurrentVersion).catch(() => {});
        void this.checkForUpdates();
        const timer = setInterval(() => void this.checkForUpdates(), CHECK_INTERVAL_MS);
        return () => clearInterval(timer);
    };

    checkForUpdates = async () => {
        if (["checking", "downloading", "installing"].includes(this._status)) {
            return;
        }
        const previous = this._info?.version;
        this._setStatus("checking");
        try {
            const update = await check();
            if (!update) {
                this._setStatus(this._info ? "available" : "idle");
                return;
            }

            await this.update?.close();
            this.update = update;
            const info: UpdateInfo = {
                version: update.version,
                currentVersion: update.currentVersion,
                date: update.date ? new Date(update.date) : null,
                notes: update.body ?? "",
            };
            this._setAvailable(info);

            notificationStore.upsert({
                id: NOTIFICATION_ID,
                title: en.updates.notificationTitle(info.version),
                description: en.updates.notificationDescription(info.currentVersion),
                createdAt: info.date ?? undefined,
                onOpen: () => this.setDialogOpen(true),
            });
            if (info.version !== previous) {
                notify.info(
                    {title: en.updates.notificationTitle(info.version), description: en.updates.toastDescription},
                    {id: NOTIFICATION_ID, action: {label: en.updates.details, onClick: () => notificationStore.open(NOTIFICATION_ID)}},
                );
            }
        } catch (error) {
            // brak sieci albo brak wydania (404): nic nie pokazujemy, spróbujemy przy kolejnym sprawdzeniu
            console.warn("Update check failed:", error);
            this._setStatus(this._info ? "available" : "idle");
        }
    };

    install = async () => {
        const update = this.update;
        if (!update || this._status === "downloading" || this._status === "installing") {
            return;
        }

        let servicesStopped = false;
        try {
            this._setStatus("downloading");
            let downloaded = 0;
            let total: number | null = null;
            this._setProgress(0, null);
            await update.download((event) => {
                if (event.event === "Started") {
                    total = event.data.contentLength ?? null;
                } else if (event.event === "Progress") {
                    downloaded += event.data.chunkLength;
                }
                this._setProgress(downloaded, total);
            });

            this._setStatus("installing");
            // instalacja podmienia pliki w DAQS.app, także Pythona i serwisy
            await invoke("prepare_for_update");
            servicesStopped = true;
            await update.install();
            await relaunch();
        } catch (error) {
            console.error("Update failed:", error);
            this._setStatus("error");
            notify.error(en.updates.failed);
            // serwisy zostały już zatrzymane: restart przywraca działającą (starą) wersję
            if (servicesStopped) {
                await relaunch();
            }
        }
    };
}

export const updateStore = new UpdateStore();
