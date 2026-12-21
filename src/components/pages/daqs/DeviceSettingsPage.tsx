import { observer } from "mobx-react-lite";
import { en } from "@/text/en.ts";
import {ChevronDown, PencilLine, Trash2} from "lucide-react";
import { Input } from "@/components/ui/input.tsx";
import {InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput} from "@/components/ui/input-group.tsx";
import { LogoMap } from "@/models/device/logo-map.ts";
import type {LogoKey} from "@/models/device/device.ts";
import {type UseFormReturn, useFormState} from "react-hook-form";
import * as z from "zod";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select.tsx";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger
} from "@/components/ui/dropdown-menu.tsx";
import {deviceFormPrefix} from "@/containers/pages/constants.ts";
import {deviceFormFields, type deviceFormSchema} from "@/features/daqqs/device-form.schema.ts";
import {Button} from "@/components/ui/button.tsx";
import {Spinner} from "@/components/ui/spinner.tsx";
import {useCallback, useEffect, useState} from "react";
import FormHeader from "@/components/layout/form/FormHeader.tsx";
import FormSection from "@/components/layout/form/FormSection.tsx";
import FormField from "@/components/layout/form/FormField.tsx";
import {formControlClassName} from "@/components/layout/form/form-control.ts";
import DeleteDeviceDialog from "@/components/pages/daqs/DeleteDeviceDialog.tsx";
import type {DeviceVariant} from "@/roots/routes.ts";

interface DeviceSettingsPageProps {
    form: UseFormReturn<any, any, any>
    onSubmit: (data: z.infer<typeof deviceFormSchema>) => Promise<void>
    onUpdate: (data: z.infer<typeof deviceFormSchema>) => Promise<void>
    handleEditability: (variant?: DeviceVariant) => boolean;
    handleNavigateToDevice: (variant: DeviceVariant) => void
    handleDelete: () => Promise<void>
    getUsbResources: () => Promise<string[]>
    variant: DeviceVariant
}


const DeviceSettingsPage = observer((props: DeviceSettingsPageProps) => {
    const { form, onSubmit, onUpdate, variant, handleEditability, handleNavigateToDevice, handleDelete, getUsbResources } = props;
    const readOnly = handleEditability(variant);
    const [resources, setResources] = useState<string[]>([]);

    const loadResources = useCallback(async () => {
        try {
            setResources(await getUsbResources());
        } catch {
            setResources([]);
        }
    }, [getUsbResources]);

    useEffect(() => {
        if (!readOnly) {
            void loadResources();
        }
    }, [loadResources, readOnly]);

    return (
        <div className="mx-auto w-full max-w-4xl pt-8">
            <FormHeader title={en.devicePage.titles[variant]} description={en.devicePage.description}>
                {variant === "inspect" &&
                    <Button variant="outline" onClick={() => handleNavigateToDevice("edit")}>
                        <PencilLine />
                        {en.devicePage.buttons.edit}
                    </Button>
                }
            </FormHeader>

            <form
                id={deviceFormPrefix}
                onSubmit={form.handleSubmit(variant === "edit" ? onUpdate : onSubmit)}
                className="divide-y"
            >
                <GeneralSection form={form} readOnly={readOnly} />
                <ConnectionSection
                    form={form}
                    readOnly={readOnly}
                    resources={resources}
                    onResourcesOpen={loadResources}
                />
                <VoltageSection form={form} readOnly={readOnly} />

                {!readOnly &&
                    <FormActions form={form} variant={variant} handleDelete={handleDelete} />
                }
            </form>
        </div>
    );
});


const FormActions = observer((
    props: {
        form: UseFormReturn<any, any, any>
        variant: DeviceVariant
        handleDelete: () => Promise<void>
    }
) => {
    const {form, variant, handleDelete} = props;
    const [deleteOpen, setDeleteOpen] = useState(false);

    const { isDirty, isSubmitting } = useFormState({ control: form.control });

    return (
        <div className="flex items-center gap-2 pt-6">
            {variant === "edit" &&
                <Button
                    type="button"
                    variant="ghost"
                    className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                    disabled={isSubmitting}
                    onClick={() => setDeleteOpen(true)}
                >
                    <Trash2 />
                    {en.devicePage.buttons.delete}
                </Button>
            }
            <Button
                type="button"
                variant="outline"
                className="ml-auto"
                disabled={!isDirty || isSubmitting}
                onClick={() => form.reset()}
            >
                {en.devicePage.buttons.reset}
            </Button>
            <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <Spinner />}
                {variant === "add" ? en.devicePage.buttons.add : en.devicePage.buttons.save}
            </Button>
            <DeleteDeviceDialog open={deleteOpen} onOpenChange={setDeleteOpen} onDelete={handleDelete} />
        </div>
    );
});


interface DeviceSectionProps {
    form: UseFormReturn<any, any, any>
    readOnly: boolean
}

const GeneralSection = observer((props: DeviceSectionProps) => {
    const { form, readOnly } = props;
    const texts = en.devicePage;

    return (
        <FormSection title={texts.generalSection.title} description={texts.generalSection.description}>
            <div className="grid grid-cols-[4rem_minmax(0,1fr)] gap-4">
                <FormField
                    form={form}
                    formPrefix={deviceFormPrefix}
                    name={deviceFormFields.logo}
                    label={texts.iconLabel}
                    readOnly={readOnly}
                    renderValue={(value) => <DeviceIcon name={value} />}
                >
                    {({ field, id, invalid }) => (
                        <Select value={field.value || "cpu"} onValueChange={field.onChange}>
                            <SelectTrigger id={id} aria-invalid={invalid} className={formControlClassName}>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent align="start">
                                <SelectGroup>
                                    {Object.keys(LogoMap).map((key) => (
                                        <SelectItem key={key} value={key} aria-label={key}>
                                            <DeviceIcon name={key} />
                                        </SelectItem>
                                    ))}
                                </SelectGroup>
                            </SelectContent>
                        </Select>
                    )}
                </FormField>
                <FormField
                    form={form}
                    formPrefix={deviceFormPrefix}
                    name={deviceFormFields.name}
                    label={texts.nameLabel}
                    readOnly={readOnly}
                >
                    {({ field, id, invalid }) => (
                        <Input
                            {...field}
                            id={id}
                            placeholder={texts.placeholders.name}
                            aria-invalid={invalid}
                            className={formControlClassName}
                        />
                    )}
                </FormField>
            </div>
        </FormSection>
    );
});

const DeviceIcon = observer((props: { name: string }) => {
    const Icon = LogoMap[props.name as LogoKey] ?? LogoMap.cpu;

    return <Icon className="size-4 shrink-0" />;
});

const ConnectionSection = observer((
    props: DeviceSectionProps & {
        resources: string[]
        onResourcesOpen: () => Promise<void>
    }
) => {
    const { form, readOnly, resources, onResourcesOpen } = props;
    const texts = en.devicePage;

    return (
        <FormSection title={texts.connectionSection.title} description={texts.connectionSection.description}>
            <AddressField
                form={form}
                readOnly={readOnly}
                name={deviceFormFields.resourceAddress}
                label={texts.daqAddress}
                placeholder={texts.placeholders.daqAddress}
                resources={resources}
                onResourcesOpen={onResourcesOpen}
            />
            <AddressField
                form={form}
                readOnly={readOnly}
                name={deviceFormFields.port}
                label={texts.thermocoupleAddress}
                placeholder={texts.placeholders.thermocoupleAddress}
                resources={resources}
                onResourcesOpen={onResourcesOpen}
            />
        </FormSection>
    );
});

// Adres wpisywany ręcznie albo wybrany z listy wykrytych urządzeń (lista odświeża się przy otwarciu)
const AddressField = observer((
    props: DeviceSectionProps & {
        name: string
        label: string
        placeholder: string
        resources: string[]
        onResourcesOpen: () => Promise<void>
    }
) => {
    const { form, readOnly, name, label, placeholder, resources, onResourcesOpen } = props;
    const texts = en.devicePage.detectedDevices;

    return (
        <FormField form={form} formPrefix={deviceFormPrefix} name={name} label={label} readOnly={readOnly}>
            {({ field, id, invalid }) => (
                <InputGroup className={formControlClassName}>
                    <InputGroupInput
                        {...field}
                        id={id}
                        placeholder={placeholder}
                        spellCheck={false}
                        aria-invalid={invalid}
                    />
                    <InputGroupAddon align="inline-end">
                        <DropdownMenu onOpenChange={(open) => open && void onResourcesOpen()}>
                            <DropdownMenuTrigger asChild>
                                <InputGroupButton size="icon-xs" aria-label={`${texts.title}: ${label}`} title={texts.title}>
                                    <ChevronDown />
                                </InputGroupButton>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-auto max-w-md">
                                <DropdownMenuLabel>{texts.title}</DropdownMenuLabel>
                                {resources.length === 0 &&
                                    <DropdownMenuItem disabled>{texts.empty}</DropdownMenuItem>
                                }
                                {resources.map((resource) => (
                                    <DropdownMenuItem
                                        key={resource}
                                        className="break-all"
                                        onSelect={() => field.onChange(resource)}
                                    >
                                        {resource}
                                    </DropdownMenuItem>
                                ))}
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </InputGroupAddon>
                </InputGroup>
            )}
        </FormField>
    );
});

const VoltageSection = observer((props: DeviceSectionProps) => {
    const { form, readOnly } = props;
    const texts = en.devicePage;

    return (
        <FormSection title={texts.voltageSection.title} description={texts.voltageSection.description}>
            <div className="grid grid-cols-2 gap-4">
                <FormField
                    form={form}
                    formPrefix={deviceFormPrefix}
                    name={deviceFormFields.voltage_slot}
                    label={texts.slot}
                    readOnly={readOnly}
                >
                    {({ field, id, invalid }) => (
                        <Select value={field.value} onValueChange={field.onChange}>
                            <SelectTrigger id={id} aria-invalid={invalid} className={formControlClassName}>
                                <SelectValue placeholder={texts.placeholders.slot} />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="1">Slot 1</SelectItem>
                                <SelectItem value="2">Slot 2</SelectItem>
                            </SelectContent>
                        </Select>
                    )}
                </FormField>
                <FormField
                    form={form}
                    formPrefix={deviceFormPrefix}
                    name={deviceFormFields.voltage_channel}
                    label={texts.channel}
                    readOnly={readOnly}
                >
                    {({ field, id, invalid }) => (
                        <Input
                            {...field}
                            id={id}
                            placeholder={texts.placeholders.channel}
                            aria-invalid={invalid}
                            className={formControlClassName}
                        />
                    )}
                </FormField>
            </div>
        </FormSection>
    );
});


export default DeviceSettingsPage;
