import { observer } from "mobx-react-lite";
import {Play} from "lucide-react";
import {en} from "@/text/en.ts";
import {fittingsFormPrefix} from "@/containers/pages/constants.ts";
import {Controller, type UseFormReturn, useFormState} from "react-hook-form";
import * as z from "zod";
import {Input} from "@/components/ui/input.tsx";
import {InputGroup, InputGroupAddon, InputGroupInput} from "@/components/ui/input-group.tsx";
import {Field, FieldContent, FieldDescription, FieldLabel} from "@/components/ui/field.tsx";
import {fittingsFormFields, fittingsFormSchema, frequencyUnits} from "@/features/fittings/fittings-form-schema.ts";
import {Button} from "@/components/ui/button.tsx";
import {Spinner} from "@/components/ui/spinner.tsx";
import {Switch} from "@/components/ui/switch.tsx";
import {Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select.tsx";
import FormHeader from "@/components/layout/form/FormHeader.tsx";
import FormSection from "@/components/layout/form/FormSection.tsx";
import FormField from "@/components/layout/form/FormField.tsx";
import FileInput from "@/components/layout/form/FileInput.tsx";
import {formControlClassName} from "@/components/layout/form/form-control.ts";
import {formatFormNumber} from "@/lib/number-format.ts";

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
        <div className="mx-auto w-full max-w-4xl pt-8">
            <FormHeader
                title={en.fittingsSettingsPage.title}
                description={en.fittingsSettingsPage.description}
            />

            <form id={fittingsFormPrefix} onSubmit={form.handleSubmit(onSubmit)}>
                {/* w trakcie dopasowania formularz jest zablokowany: wynik dotyczy wysłanych ustawień */}
                <fieldset disabled={isRunning} className="min-w-0 divide-y">
                    <PTRDataSection form={form} disabled={isRunning} onDataFileChange={onDataFileChange} />
                    <PTRProcessingSection form={form} disabled={isRunning} />
                    {groups.map((group) => (
                        <PTRGroupSection key={group.title} form={form} group={group} />
                    ))}
                </fieldset>
                <FormActions form={form} onReset={onReset} isRunning={isRunning} />
            </form>
        </div>
    );
});

// Pasek przyklejony do dołu okna: formularz jest długi, a dopasowanie uruchamia się wielokrotnie
const FormActions = observer((props: {
    form: UseFormReturn<any, any, any>
    onReset: () => void
    isRunning: boolean
}) => {
    const {form, onReset, isRunning} = props;

    const { isDirty } = useFormState({ control: form.control });

    return (
        <div className="sticky bottom-0 z-20 flex items-center justify-end gap-2 border-t bg-background py-4">
            <Button
                type="button"
                variant="outline"
                disabled={!isDirty || isRunning}
                onClick={() => onReset()}
            >
                {en.fittingsSettingsPage.buttons.reset}
            </Button>
            <Button type="submit" disabled={isRunning}>
                {isRunning ? <Spinner /> : <Play />}
                {isRunning ? en.fittingsSettingsPage.buttons.running : en.fittingsSettingsPage.buttons.run}
            </Button>
        </div>
    );
});

const PTRDataSection = observer((props: {
    form: UseFormReturn<any, any, any>
    disabled: boolean
    onDataFileChange: (file: File | undefined) => void
}) => {
    const {form, disabled, onDataFileChange} = props
    const texts = en.fittingsSettingsPage;

    return (
        <FormSection title={texts.dataSection.title} description={texts.dataSection.description}>
            <FormField
                form={form}
                formPrefix={fittingsFormPrefix}
                name={fittingsFormFields.dataFile}
                label={texts.dataFile}
                hint={texts.dataFileHint}
            >
                {({ field, id, invalid }) => (
                    <FileInput
                        id={id}
                        name={field.name}
                        inputRef={field.ref}
                        onBlur={field.onBlur}
                        file={field.value}
                        accept=".dat,.txt"
                        placeholder={texts.placeholders.dataFile}
                        buttonLabel={texts.buttons.browse}
                        invalid={invalid}
                        onFileChange={(file) => {
                            field.onChange(file);
                            onDataFileChange(file);
                        }}
                    />
                )}
            </FormField>
            <div className="grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-2">
                <FormField
                    form={form}
                    formPrefix={fittingsFormPrefix}
                    name={fittingsFormFields.sampleName}
                    label={texts.sampleName}
                >
                    {({ field, id, invalid }) => (
                        <Input
                            {...field}
                            id={id}
                            placeholder={texts.placeholders.sampleName}
                            aria-invalid={invalid}
                            className={formControlClassName}
                        />
                    )}
                </FormField>
                <FormField
                    form={form}
                    formPrefix={fittingsFormPrefix}
                    name={fittingsFormFields.frequencyUnit}
                    label={texts.frequencyUnit}
                >
                    {({ field, id, invalid }) => (
                        <Select value={field.value} onValueChange={field.onChange} disabled={disabled}>
                            <SelectTrigger id={id} aria-invalid={invalid} className={formControlClassName}>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectGroup>
                                    {frequencyUnits.map((unit) => (
                                        <SelectItem key={unit} value={unit}>{unit}</SelectItem>
                                    ))}
                                </SelectGroup>
                            </SelectContent>
                        </Select>
                    )}
                </FormField>
            </div>
        </FormSection>
    );
})

const PTRProcessingSection = observer((props: {
    form: UseFormReturn<any, any, any>
    disabled: boolean
}) => {
    const {form, disabled} = props
    const texts = en.fittingsSettingsPage;
    const normalizedId = `${fittingsFormPrefix}-${fittingsFormFields.alreadyNormalized}`;

    return (
        <FormSection title={texts.processingSection.title} description={texts.processingSection.description}>
            <Controller
                name={fittingsFormFields.alreadyNormalized}
                control={form.control}
                render={({ field }) => (
                    <Field orientation="horizontal">
                        <FieldContent>
                            <FieldLabel htmlFor={normalizedId}>{texts.alreadyNormalized}</FieldLabel>
                            <FieldDescription>{texts.alreadyNormalizedHint}</FieldDescription>
                        </FieldContent>
                        <Switch
                            id={normalizedId}
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            disabled={disabled}
                        />
                    </Field>
                )}
            />
            <div className="grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-2">
                <PTRField form={form} name="maxFrequency" />
                <PTRField form={form} name="outlierThreshold" />
            </div>
        </FormSection>
    );
})

type PTRFieldName = keyof typeof en.fittingsSettingsPage.parameters

interface PTRFieldTexts {
    label: string
    unit?: string
    hint?: string
}

const PTRField = observer((props: {
    form: UseFormReturn<any>;
    name: PTRFieldName
}) => {
    const {form, name} = props
    const {label, unit, hint}: PTRFieldTexts = en.fittingsSettingsPage.parameters[name];
    const placeholder = en.fittingsSettingsPage.placeholders[name];

    return (
        <FormField
            form={form}
            formPrefix={fittingsFormPrefix}
            name={fittingsFormFields[name]}
            label={label}
            hint={hint}
        >
            {({ field, id, invalid }) => (
                <InputGroup className={formControlClassName}>
                    <InputGroupInput
                        {...field}
                        id={id}
                        inputMode="decimal"
                        placeholder={typeof placeholder === "number" ? formatFormNumber(placeholder) : placeholder}
                        value={field.value ?? ""}
                        aria-invalid={invalid}
                    />
                    {unit && <InputGroupAddon align="inline-end">{unit}</InputGroupAddon>}
                </InputGroup>
            )}
        </FormField>
    )
})

type PTRGroup = {
    title: string
    description: string
    fields: PTRFieldName[]
}

const groups: PTRGroup[] = [
    { ...en.fittingsSettingsPage.ptGroup.layer1, fields: ["l1", "k1", "alfa1"] },
    { ...en.fittingsSettingsPage.ptGroup.layer2, fields: ["l2", "c2", "anisotropy"] },
    { ...en.fittingsSettingsPage.ptGroup.substrate, fields: ["k3", "alfa3"] },
    { ...en.fittingsSettingsPage.ptGroup.interfaceAndBeam, fields: ["r21", "dPump", "q"] },
    { ...en.fittingsSettingsPage.ptGroup.optimization, fields: ["numberOfStarts", "weight"] },
]

const PTRGroupSection = observer((props: {
    form: UseFormReturn<any>
    group: PTRGroup
}) => {
    const {form, group} = props

    return (
        <FormSection title={group.title} description={group.description}>
            <div className="grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-2">
                {group.fields.map((name) => (
                    <PTRField key={name} form={form} name={name} />
                ))}
            </div>
        </FormSection>
    )
})


export default FittingsSettingsPage;
