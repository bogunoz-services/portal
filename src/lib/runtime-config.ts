// Adresy serwisów ustalane przy starcie aplikacji, a nie przy buildzie.
// Ten sam bundle działa w trzech środowiskach, źródła sprawdzane po kolei:
//  1. window.__APP_CONFIG__  aplikacja desktopowa (Tauri): Rust wstrzykuje adresy przed
//                            załadowaniem strony; porty serwisów lokalnych są losowane przy starcie
//  2. /config.json           kontener portalu (nginx): plik generowany ze zmiennych środowiskowych
//  3. import.meta.env.VITE_* `npm run dev` (portal/.env)

export interface RuntimeConfig {
    dataPlatformUrl: string;
    experimentServiceUrl: string;
    ptrPlatformUrl: string;
    ptrServiceUrl: string;
}

declare global {
    interface Window {
        __APP_CONFIG__?: Partial<RuntimeConfig>;
    }
}

const KEYS: (keyof RuntimeConfig)[] = ["dataPlatformUrl", "experimentServiceUrl", "ptrPlatformUrl", "ptrServiceUrl"];

const fromViteEnv = (): Partial<RuntimeConfig> => ({
    dataPlatformUrl: import.meta.env.VITE_DP_API_URL,
    experimentServiceUrl: import.meta.env.VITE_ES_API_URL,
    ptrPlatformUrl: import.meta.env.VITE_PTR_PLATFORM_API_URL,
    ptrServiceUrl: import.meta.env.VITE_PTR_API_URL,
});

const fromConfigFile = async (): Promise<Partial<RuntimeConfig> | null> => {
    try {
        const response = await fetch("/config.json", {cache: "no-store"});
        // serwer dev Vite może odpowiedzieć index.html zamiast 404, stąd sprawdzenie typu
        if (!response.ok || !response.headers.get("content-type")?.includes("application/json")) {
            return null;
        }
        return await response.json() as Partial<RuntimeConfig>;
    } catch {
        return null;
    }
};

// Puste wartości (np. "" z niewypełnionej zmiennej) nie nadpisują źródeł o niższym priorytecie
const merge = (...sources: (Partial<RuntimeConfig> | null | undefined)[]): RuntimeConfig => {
    const result = {} as RuntimeConfig;
    for (const key of KEYS) {
        result[key] = sources.map((s) => s?.[key]).find((v) => typeof v === "string" && v.trim() !== "") ?? "";
    }
    return result;
};

let config: RuntimeConfig | null = null;

export const loadRuntimeConfig = async (): Promise<RuntimeConfig> => {
    const injected = window.__APP_CONFIG__;
    config = merge(injected, injected ? null : await fromConfigFile(), fromViteEnv());

    const missing = KEYS.filter((key) => !config![key]);
    if (missing.length > 0) {
        console.warn("Missing service URLs in runtime config:", missing);
    }
    return config;
};

export const getRuntimeConfig = (): RuntimeConfig => {
    if (!config) {
        throw new Error("Runtime config not loaded: call loadRuntimeConfig() before rendering the app");
    }
    return config;
};
