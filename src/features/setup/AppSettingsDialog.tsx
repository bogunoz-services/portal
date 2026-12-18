import {useEffect, useState} from "react";
import {TriangleAlert} from "lucide-react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle
} from "@/components/ui/dialog.tsx";
import {Button} from "@/components/ui/button.tsx";
import {Spinner} from "@/components/ui/spinner.tsx";
import {Alert, AlertDescription} from "@/components/ui/alert.tsx";
import {type AppInfo, type AppSettings, desktop, errorMessage} from "@/lib/desktop.ts";
import {ModeForm} from "@/features/setup/ModeForm.tsx";
import {useModeForm} from "@/features/setup/use-mode-form.ts";
import {en} from "@/text/en.ts";

interface AppSettingsDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

const sameSettings = (a: AppSettings | null, b: AppSettings | null) => JSON.stringify(a) === JSON.stringify(b);

// Zmiana trybu pracy po instalacji (menu użytkownika -> Application settings, tylko desktop)
const AppSettingsDialog = ({open, onOpenChange}: AppSettingsDialogProps) => {
    const [info, setInfo] = useState<AppInfo | null>(null);

    useEffect(() => {
        if (open) {
            desktop.getAppInfo().then(setInfo).catch(() => setInfo({settings: null, dataDir: ""}));
        } else {
            setInfo(null);
        }
    }, [open]);

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-xl">
                <DialogHeader>
                    <DialogTitle>{en.setup.settings.title}</DialogTitle>
                    <DialogDescription>{en.setup.settings.description}</DialogDescription>
                </DialogHeader>
                {info
                    // klucz: formularz startuje od aktualnych ustawień przy każdym otwarciu
                    ? <SettingsBody key={JSON.stringify(info.settings)} info={info} onCancel={() => onOpenChange(false)}/>
                    : <div className="flex justify-center py-8"><Spinner/></div>}
            </DialogContent>
        </Dialog>
    );
};

const SettingsBody = ({info, onCancel}: {info: AppInfo; onCancel: () => void}) => {
    const form = useModeForm(info.settings);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const changed = form.settings !== null && !sameSettings(form.settings, info.settings);

    const save = async () => {
        if (!form.settings) {
            return;
        }
        setSaving(true);
        setError(null);
        try {
            // aplikacja restartuje się w nowym trybie; ten kod zwykle nie wraca
            await desktop.changeSettings(form.settings);
        } catch (e) {
            setError(errorMessage(e));
            setSaving(false);
        }
    };

    return (
        <>
            <ModeForm form={form} dataDir={info.dataDir} disabled={saving}/>
            {form.mode !== info.settings?.mode && (
                <Alert>
                    <TriangleAlert/>
                    <AlertDescription>{en.setup.settings.dataNotMoved}</AlertDescription>
                </Alert>
            )}
            {error && <p className="text-sm text-destructive">{error}</p>}
            <DialogFooter>
                <Button variant="outline" onClick={onCancel} disabled={saving}>{en.setup.settings.cancel}</Button>
                <Button onClick={save} disabled={!changed || saving}>
                    {saving && <Spinner/>}
                    {en.setup.settings.save}
                </Button>
            </DialogFooter>
        </>
    );
};

export default AppSettingsDialog;
