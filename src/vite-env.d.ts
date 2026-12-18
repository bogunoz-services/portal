/// <reference types="vite/client" />

interface ImportMetaEnv {
    readonly VITE_ES_API_URL: string;
    readonly VITE_DP_API_URL: string;
    readonly VITE_PTR_API_URL: string;
    readonly VITE_PTR_PLATFORM_API_URL: string;

    readonly VITE_FIREBASE_API_KEY: string;
    readonly VITE_FIREBASE_APP_ID: string;
    readonly VITE_FIREBASE_PROJECT_ID: string;
    readonly VITE_FIREBASE_AUTH_DOMAIN: string;
}

interface ImportMeta {
    readonly env: ImportMetaEnv;
}