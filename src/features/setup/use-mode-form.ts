import {useCallback, useState} from "react";
import {type AppSettings, desktop, errorMessage, type ServerCheck} from "@/lib/desktop.ts";

export type Mode = AppSettings["mode"];

export type CheckState =
    | {status: "idle"}
    | {status: "checking"}
    | {status: "done"; result: ServerCheck}
    | {status: "error"; message: string};

// Stan formularza wyboru trybu, wspólny dla kreatora i ustawień aplikacji.
// Tryb serwera można zapisać dopiero po udanym teście połączenia dla aktualnie wpisanego adresu.
export const useModeForm = (initial: AppSettings | null) => {
    const [mode, setMode] = useState<Mode>(initial?.mode ?? "local");
    const [url, setUrlState] = useState(initial?.mode === "server" ? initial.url : "");
    const [check, setCheck] = useState<CheckState>({status: "idle"});

    const setUrl = useCallback((value: string) => {
        setUrlState(value);
        // wynik testu dotyczył poprzedniego adresu
        setCheck({status: "idle"});
    }, []);

    const testConnection = useCallback(async () => {
        setCheck({status: "checking"});
        try {
            setCheck({status: "done", result: await desktop.checkServer(url)});
        } catch (error) {
            setCheck({status: "error", message: errorMessage(error)});
        }
    }, [url]);

    const serverReady = check.status === "done" && check.result.dataPlatform.ok && check.result.ptrPlatform.ok;

    const settings: AppSettings | null =
        mode === "local" ? {mode: "local"}
            : serverReady && check.status === "done" ? {mode: "server", url: check.result.url}
                : null;

    return {mode, setMode, url, setUrl, check, testConnection, settings};
};

export type ModeFormState = ReturnType<typeof useModeForm>;
