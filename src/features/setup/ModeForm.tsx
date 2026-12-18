import {CheckCircle2, HardDrive, Server, TriangleAlert, XCircle} from "lucide-react";
import {RadioGroup, RadioGroupItem} from "@/components/ui/radio-group.tsx";
import {
    Field,
    FieldContent,
    FieldDescription,
    FieldError,
    FieldLabel,
    FieldTitle
} from "@/components/ui/field.tsx";
import {Input} from "@/components/ui/input.tsx";
import {Button} from "@/components/ui/button.tsx";
import {Spinner} from "@/components/ui/spinner.tsx";
import {Alert, AlertDescription, AlertTitle} from "@/components/ui/alert.tsx";
import type {Probe} from "@/lib/desktop.ts";
import type {Mode, ModeFormState} from "@/features/setup/use-mode-form.ts";
import {en} from "@/text/en.ts";

interface ModeFormProps {
    form: ModeFormState;
    dataDir: string;
    disabled?: boolean;
}

const MODE_OPTIONS: {mode: Mode; icon: typeof HardDrive}[] = [
    {mode: "local", icon: HardDrive},
    {mode: "server", icon: Server},
];

export const ModeForm = ({form, dataDir, disabled}: ModeFormProps) => {
    const {mode, setMode, url, setUrl, check, testConnection} = form;
    const texts = en.setup;

    return (
        <div className="flex flex-col gap-5">
            <RadioGroup value={mode} onValueChange={(value) => setMode(value as Mode)} disabled={disabled}>
                {MODE_OPTIONS.map(({mode: option, icon: Icon}) => (
                    <FieldLabel key={option} htmlFor={`mode-${option}`}>
                        <Field orientation="horizontal">
                            <Icon className="size-5 shrink-0 text-muted-foreground"/>
                            <FieldContent>
                                <FieldTitle>{texts.modes[option].title}</FieldTitle>
                                <FieldDescription>{texts.modes[option].description}</FieldDescription>
                            </FieldContent>
                            <RadioGroupItem value={option} id={`mode-${option}`}/>
                        </Field>
                    </FieldLabel>
                ))}
            </RadioGroup>

            {mode === "local" && (
                <p className="text-sm text-muted-foreground">
                    {texts.localDataLocation}{" "}
                    <code className="break-all rounded bg-muted px-1 py-0.5 font-mono text-xs">{dataDir}</code>
                </p>
            )}

            {mode === "server" && (
                <form
                    className="flex flex-col gap-3"
                    onSubmit={(event) => {
                        event.preventDefault();
                        void testConnection();
                    }}
                >
                    <Field>
                        <FieldLabel htmlFor="server-url">{texts.serverUrl.label}</FieldLabel>
                        <div className="flex gap-2">
                            <Input
                                id="server-url"
                                value={url}
                                onChange={(event) => setUrl(event.target.value)}
                                placeholder="https://daqs.example.edu"
                                autoCapitalize="off"
                                autoCorrect="off"
                                spellCheck={false}
                                disabled={disabled}
                                aria-invalid={check.status === "error"}
                            />
                            <Button type="submit" variant="outline" disabled={disabled || !url.trim() || check.status === "checking"}>
                                {check.status === "checking" && <Spinner/>}
                                {texts.serverUrl.test}
                            </Button>
                        </div>
                        <FieldDescription>{texts.serverUrl.description}</FieldDescription>
                        {check.status === "error" && <FieldError>{check.message}</FieldError>}
                    </Field>

                    {check.status === "done" && (
                        <div className="flex flex-col gap-2">
                            <ProbeRow label={texts.serverUrl.dataPlatform} probe={check.result.dataPlatform}/>
                            <ProbeRow label={texts.serverUrl.ptrPlatform} probe={check.result.ptrPlatform}/>
                            {check.result.insecure && (
                                <Alert>
                                    <TriangleAlert/>
                                    <AlertTitle>{texts.insecure.title}</AlertTitle>
                                    <AlertDescription>{texts.insecure.description}</AlertDescription>
                                </Alert>
                            )}
                        </div>
                    )}
                </form>
            )}
        </div>
    );
};

const ProbeRow = ({label, probe}: {label: string; probe: Probe}) => (
    <div className="flex items-start gap-2 text-sm">
        {probe.ok
            ? <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-green-600"/>
            : <XCircle className="mt-0.5 size-4 shrink-0 text-destructive"/>}
        <span>
            {label}
            {!probe.ok && <span className="block text-xs text-muted-foreground">{probe.error}</span>}
        </span>
    </div>
);
