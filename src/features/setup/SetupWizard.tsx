import {useEffect, useState} from "react";
import {Button} from "@/components/ui/button.tsx";
import {Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle} from "@/components/ui/card.tsx";
import {Spinner} from "@/components/ui/spinner.tsx";
import {desktop, errorMessage} from "@/lib/desktop.ts";
import {ModeForm} from "@/features/setup/ModeForm.tsx";
import {useModeForm} from "@/features/setup/use-mode-form.ts";
import {en} from "@/text/en.ts";

// Kreator pierwszego uruchomienia aplikacji desktopowej (okno "setup", src-tauri/src/lib.rs).
// Po zapisie Rust zamyka to okno i uruchamia aplikację w wybranym trybie.
const SetupWizard = () => {
    const form = useModeForm(null);
    const [dataDir, setDataDir] = useState("");
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        desktop.getAppInfo().then((info) => setDataDir(info.dataDir)).catch(() => {});
    }, []);

    const finish = async () => {
        if (!form.settings) {
            return;
        }
        setSaving(true);
        setError(null);
        try {
            await desktop.completeSetup(form.settings);
        } catch (e) {
            setError(errorMessage(e));
            setSaving(false);
        }
    };

    return (
        <main className="flex min-h-svh items-center justify-center bg-muted/40 p-6">
            <Card className="w-full max-w-xl">
                <CardHeader className="gap-3">
                    <img src="/daq-icon-192.png" alt="" className="size-12"/>
                    <CardTitle className="text-xl">{en.setup.wizard.title}</CardTitle>
                    <CardDescription>{en.setup.wizard.description}</CardDescription>
                </CardHeader>
                <CardContent>
                    <ModeForm form={form} dataDir={dataDir} disabled={saving}/>
                </CardContent>
                <CardFooter className="flex-col items-stretch gap-3">
                    {error && <p className="text-sm text-destructive">{error}</p>}
                    <div className="flex items-center justify-between gap-4">
                        <p className="text-xs text-muted-foreground">{en.setup.wizard.changeLater}</p>
                        <Button onClick={finish} disabled={!form.settings || saving}>
                            {saving && <Spinner/>}
                            {en.setup.wizard.finish}
                        </Button>
                    </div>
                </CardFooter>
            </Card>
        </main>
    );
};

export default SetupWizard;
