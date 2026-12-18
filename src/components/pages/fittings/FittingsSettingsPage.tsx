import { observer } from "mobx-react-lite";
import {Card, CardContent} from "@/components/ui/card.tsx";
import {Braces, Layers, type LucideIcon, NotebookPen, Play, Ruler, SlidersHorizontal, Undo2, Waves} from "lucide-react";
import {Separator} from "@/components/ui/separator.tsx";
import {en} from "@/text/en.ts";
import {fittingsFormPrefix} from "@/containers/pages/constants.ts";
import {Controller, type UseFormReturn, useFormState} from "react-hook-form";
import * as z from "zod";
import {Input} from "@/components/ui/input.tsx";
import {FieldLabel} from "@/components/ui/field.tsx";
import {fittingsFormFields, fittingsFormSchema, frequencyUnits} from "@/features/fittings/fittings-form-schema.ts";
import {cn} from "cn";
import SectionHeader from "@/components/layout/page/SectionHeader.tsx";
import {ButtonGroup} from "@/components/ui/button-group.tsx";
import {Button} from "@/components/ui/button.tsx";
import {Spinner} from "@/components/ui/spinner.tsx";
import {Switch} from "@/components/ui/switch.tsx";
import {Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select.tsx";

export type FittingsFormValues = z.infer<typeof fittingsFormSchema>;

interface FittingsSettingsPageProps {
    form: UseFormReturn<any, any, any>
    onSubmit: (data: z.infer<typeof fittingsFormSchema>) => Promise<void>
    onReset: () => void
    onDataFileChange: (file: File | undefined) => void
    isRunning: boolean
}

const FittingsSettingsPage = observer((props: FittingsSettingsPageProps) => {
    const {form, onSubmit, onReset, onDataFileChange, isRunning} = props;

    return (
        <div className="flex flex-col gap-6 pt-6">
            <div>
                <ContextButtons
                    form={form}
                    onReset={onReset}
                    isRunning={isRunning}
                />
            </div>

            <div className="w-full space-y-6 flex flex-col items-start">
                <form id={fittingsFormPrefix} onSubmit={form.handleSubmit(onSubmit)} className="w-full space-y-6">
                    {/* w trakcie dopasowania formularz jest zablokowany: wynik dotyczy wysłanych ustawień */}
                    <fieldset disabled={isRunning} className="w-full space-y-6 group">
                        <div className="flex flex-col md:flex-row gap-6 w-full">
                            <div className="w-full md:w-5/12 space-y-6">
                                <PTRForwardModels
                                    form={form}
                                    onDataFileChange={onDataFileChange}
                                />
                                <PTRDataProcessing
                                    form={form}
                                    disabled={isRunning}
                                />
                            </div>
                            <div className="w-full md:w-7/12">
                                <PTRConfiguration
                                    form={form}
                                />
                            </div>
                        </div>
                    </fieldset>
                </form>
            </div>

        </div>
    );
});

const ContextButtons = observer((props: {
    form: UseFormReturn<any, any, any>
    onReset: () => void
    isRunning: boolean
}) => {
    const {form, onReset, isRunning} = props;

    const { isDirty } = useFormState({ control: form.control });

    return (
        <ButtonGroup>
            <Button type="submit" form={fittingsFormPrefix} disabled={isRunning}>
                {isRunning ? <Spinner /> : <Play />}
                {isRunning ? en.fittingsSettingsPage.buttons.running : en.fittingsSettingsPage.buttons.run}
            </Button>
            <Button
                type="button"
                variant="outline"
                disabled={!isDirty || isRunning}
                onClick={() => onReset()}
                title={en.fittingsSettingsPage.buttons.reset}
                aria-label={en.fittingsSettingsPage.buttons.reset}
            >
                <Undo2 className="size-4" />
            </Button>
        </ButtonGroup>
    );
});

const PTRForwardModels = observer((props: {
    form: UseFormReturn<any, any, any>
    onDataFileChange: (file: File | undefined) => void
}) => {
    const {form, onDataFileChange} = props

    return (
        <Card>
            <SectionHeader
                icon={NotebookPen}
                title={en.fittingsSettingsPage.PTRForwardModelsLabel}
                description={`${en.fittingsSettingsPage.PTRForwardModelsDescription}.`}
            />

            <CardContent className="space-y-8">
                <Controller
                    name={fittingsFormFields.dataFile}
                    control={form.control}
                    render={({ field: { value, onChange, ...field }, fieldState }) => (
                        <div className="flex gap-2 w-full">
                            <FieldLabel className="text-xs font-medium text-nowrap">
                                {en.fittingsSettingsPage.dataFile}
                            </FieldLabel>
                            <Separator orientation="vertical" />
                            <div className="flex flex-col gap-1 flex-1">
                                <Input
                                    type="file"
                                    accept=".dat,.txt"
                                    {...field} // zawiera ref, name, onBlur (bez value)
                                    onChange={(e) => {
                                        // schemat oczekuje jednego pliku, nie FileList
                                        const file = e.target.files?.[0];
                                        onChange(file);
                                        onDataFileChange(file);
                                    }}
                                    aria-invalid={fieldState.invalid}
                                />
                                {fieldState.error ? (
                                    <span className="text-xs text-destructive">
                                        {fieldState.error.message}
                                    </span>
                                ) : (
                                    <span className="text-xs text-muted-foreground">
                                        {en.fittingsSettingsPage.dataFileHint}
                                    </span>
                                )}
                            </div>
                        </div>
                    )}
                />
                <Controller
                    name={fittingsFormFields.sampleName}
                    control={form.control}
                    render={({ field, fieldState }) => (
                        <div className="flex gap-2 w-full">
                            <FieldLabel className="text-xs font-medium text-nowrap">
                                {en.fittingsSettingsPage.sampleName}
                            </FieldLabel>
                            <Separator orientation="vertical" />
                            <div className="flex flex-col gap-1 flex-1">
                                <Input
                                    placeholder={en.fittingsSettingsPage.placeholders.sampleName}
                                    {...field}
                                    aria-invalid={fieldState.invalid}
                                />
                                {fieldState.error && (
                                    <span className="text-xs text-destructive">
                                        {fieldState.error.message}
                                     </span>
                                )}
                            </div>

                        </div>
                    )}
                />
                <Controller
                    name={fittingsFormFields.numberOfStarts}
                    control={form.control}
                    render={({ field, fieldState }) => (
                        <div className="flex gap-2 w-full">
                            <FieldLabel className="text-xs font-medium text-nowrap">
                                {en.fittingsSettingsPage.numberOfStarts}
                            </FieldLabel>
                            <Separator orientation="vertical" />
                            <div className="flex flex-col gap-1 flex-1">
                                <Input
                                    inputMode="numeric"
                                    placeholder={en.fittingsSettingsPage.placeholders.numberOfStarts.toString()}
                                    {...field}
                                    aria-invalid={fieldState.invalid}
                                />
                                {fieldState.error && (
                                    <span className="text-xs text-destructive">
                                        {fieldState.error.message}
                                     </span>
                                )}
                            </div>

                        </div>
                    )}
                />
            </CardContent>
        </Card>
    );
})

const PTRDataProcessing = observer((props: {
    form: UseFormReturn<any, any, any>
    disabled: boolean
}) => {
    const {form, disabled} = props

    return (
        <Card>
            <SectionHeader
                icon={SlidersHorizontal}
                title={en.fittingsSettingsPage.dataProcessingLabel}
            />

            <CardContent className="space-y-6">
                <Controller
                    name={fittingsFormFields.alreadyNormalized}
                    control={form.control}
                    render={({ field }) => (
                        <div className="flex items-center justify-between gap-2 w-full">
                            <FieldLabel htmlFor={field.name} className="text-xs font-medium">
                                {en.fittingsSettingsPage.alreadyNormalized}
                            </FieldLabel>
                            <Switch
                                id={field.name}
                                checked={field.value}
                                onCheckedChange={field.onChange}
                                disabled={disabled}
                            />
                        </div>
                    )}
                />
                <Controller
                    name={fittingsFormFields.frequencyUnit}
                    control={form.control}
                    render={({ field, fieldState }) => (
                        <div className="flex items-center justify-between gap-2 w-full">
                            <FieldLabel htmlFor={field.name} className="text-xs font-medium">
                                {en.fittingsSettingsPage.frequencyUnit}
                            </FieldLabel>
                            <Select
                                value={field.value}
                                onValueChange={field.onChange}
                                disabled={disabled}
                            >
                                <SelectTrigger
                                    id={field.name}
                                    aria-invalid={fieldState.invalid}
                                >
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent align="end">
                                    <SelectGroup>
                                        {frequencyUnits.map((unit) => (
                                            <SelectItem key={unit} value={unit}>{unit}</SelectItem>
                                        ))}
                                    </SelectGroup>
                                </SelectContent>
                            </Select>
                        </div>
                    )}
                />
                <div className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2">
                    <PTRField form={form} name="maxFrequency" hint={en.fittingsSettingsPage.maxFrequencyHint} />
                    <PTRField form={form} name="outlierThreshold" hint={en.fittingsSettingsPage.outlierThresholdHint} />
                </div>
            </CardContent>
        </Card>
    );
})

type PTRFieldName = keyof typeof en.fittingsSettingsPage.placeholders & keyof typeof fittingsFormFields

const PTRField = observer((props: {
    form: UseFormReturn<any>;
    name: PTRFieldName
    hint?: string
}) => {
    const {form, name, hint} = props

    return (
        <Controller
            name={fittingsFormFields[name]}
            control={form.control}
            render={({ field, fieldState }) => (
                <div className="flex flex-col gap-1.5">
                    <FieldLabel className="text-xs font-medium">
                        {en.fittingsSettingsPage[name]}
                    </FieldLabel>
                    <Input
                        inputMode="decimal"
                        placeholder={en.fittingsSettingsPage.placeholders[name].toString()}
                        {...field}
                        value={field.value ?? ""}
                        aria-invalid={fieldState.invalid}
                    />
                    {fieldState.error ? (
                        <span className="text-xs text-destructive">{fieldState.error.message}</span>
                    ) : hint && (
                        <span className="text-xs text-muted-foreground">{hint}</span>
                    )}
                </div>
            )}
        />
    )
})

type PTRGroup = {
    title: string
    icon: LucideIcon
    gridClassName: string
    fields: { name: PTRFieldName }[]
}

const groups: PTRGroup[] = [
    {
        title: en.fittingsSettingsPage.ptGroup.geometry,
        icon: Ruler,
        gridClassName: "sm:grid-cols-2 lg:grid-cols-3",
        fields: [{ name: "l1" }, { name: "l2" }, { name: "dPump" }],
    },
    {
        title: en.fittingsSettingsPage.ptGroup.l1Params,
        icon: Layers,
        gridClassName: "sm:grid-cols-2",
        fields: [{ name: "k1" }, { name: "alfa1" }],
    },
    {
        title: en.fittingsSettingsPage.ptGroup.l2Params,
        icon: Layers,
        gridClassName: "sm:grid-cols-2",
        fields: [{ name: "c2" }],
    },
    {
        title: en.fittingsSettingsPage.ptGroup.l3Params,
        icon: Layers,
        gridClassName: "sm:grid-cols-2",
        fields: [{ name: "k3" }, { name: "alfa3" }],
    },
    {
        title:  en.fittingsSettingsPage.ptGroup.flowAndMaterial,
        icon: Waves,
        gridClassName: "sm:grid-cols-2",
        fields: [{ name: "r21" }, { name: "anisotropy" }, { name: "q" }, { name: "weight" }],
    },
]

const PTRGroupSection = observer((props: {
    form: UseFormReturn<any>
    group: PTRGroup
}) => {
    const {form, group} = props
    const Icon = group.icon

    return (
        <section className="rounded-lg border bg-muted/30 overflow-hidden">
            <div className="flex items-center gap-2 border-b bg-muted/40 px-4 py-2.5">
                <Icon className="size-3.5 text-primary" />
                <h4 className="text-xs font-semibold">{group.title}</h4>
            </div>
            <div className={cn("grid grid-cols-1 gap-x-4 gap-y-4 p-4", group.gridClassName)}>
                {group.fields.map((f) => (
                    <PTRField key={f.name} form={form} name={f.name} />
                ))}
            </div>
        </section>
    )
})

const PTRConfiguration = observer((props: {
    form: UseFormReturn<any, any, any>
}) => {
    const {form} = props

    return (
        <Card>
            <SectionHeader
                icon={Braces}
                title={en.fittingsSettingsPage.PTRConfigurationLabel}
                description={`${en.fittingsSettingsPage.PTRConfigurationDescription}.`}
            />
            <CardContent className="space-y-4">
                {groups.map((group) => (
                    <PTRGroupSection key={group.title} form={form} group={group} />
                ))}
            </CardContent>
        </Card>
    )
})



export default FittingsSettingsPage;
