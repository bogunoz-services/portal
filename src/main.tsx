import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import {loadRuntimeConfig} from "@/lib/runtime-config.ts";
import {ThemeProvider} from "@/components/theme-provider.tsx";
import SetupWizard from "@/features/setup/SetupWizard.tsx";

declare global {
    interface Window {
        // okno kreatora pierwszego uruchomienia aplikacji desktopowej (src-tauri/src/lib.rs)
        __APP_SETUP__?: boolean;
    }
}

if (window.__APP_SETUP__) {
    createRoot(document.getElementById('root')!).render(
        <StrictMode>
            <ThemeProvider defaultTheme="light" storageKey="vite-ui-theme">
                <SetupWizard/>
            </ThemeProvider>
        </StrictMode>,
    )
} else {
    // Adresy serwisów muszą być znane, zanim pierwszy komponent wyśle żądanie
    loadRuntimeConfig().then(() => {
        createRoot(document.getElementById('root')!).render(
            <StrictMode>
                <App/>
            </StrictMode>,
        )
    })
}
