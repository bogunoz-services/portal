import { observer } from "mobx-react-lite";
import { FieldError, FieldLabel } from "@/components/ui/field.tsx";
import { en } from "@/text/en.ts";
import {Link, Computer, CheckCircle2, PlusCircle, Trash2, PencilLine, Undo2, Usb} from "lucide-react";
import { Input } from "@/components/ui/input.tsx";
import { LogoMap } from "@/models/device/logo-map.ts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card.tsx";
import {Controller, type UseFormReturn, useFormState} from "react-hook-form";
import * as z from "zod";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select.tsx";
import {deviceFormPrefix} from "@/containers/pages/constants.ts";
import {deviceFormFields, type deviceFormSchema} from "@/features/daqqs/device-form.schema.ts";
import {Separator} from "@/components/ui/separator.tsx";
import {ButtonGroup} from "@/components/ui/button-group.tsx";
import {Button} from "@/components/ui/button.tsx";
import {useEffect, useState} from "react";



interface DeviceSettingsPageProps {
    form: UseFormReturn<any, any, any>
    onSubmit: (data: z.infer<typeof deviceFormSchema>) => Promise<void>
    onUpdate: (data: z.infer<typeof deviceFormSchema>) => Promise<void>
    handleEditability: (variant?: "inspect" | "edit" | "add") => boolean;
    handleNavigateToDevice: (variant: ("inspect" | "edit" | "add")) => void
    handleDelete: () => void
    getUsbResources: () => Promise<string[]>
    variant?: "inspect" | "edit" | "add"
}


const DeviceSettingsPage = observer((props: DeviceSettingsPageProps) => {
    const { form, onSubmit, onUpdate, variant, handleEditability, handleNavigateToDevice, handleDelete, getUsbResources } = props;
    const disable = handleEditability(variant);
    const [resources, setResources] = useState<string[]>([]);

    useEffect(() => {
        const load = async () => {
            try {
                setResources(await getUsbResources());
            } catch (error) {
                setResources([]);
            }
        }

        load()
    }, []);

    return (
        <div className="min-h-screen p-6 flex flex-col pl-10 pr-10">
           <ContextButtons
               onUpdate={onUpdate}
               variant={variant}
               handleNavigateToDevice={handleNavigateToDevice}
               handleDelete={handleDelete}
               form={form}
           />

            <div className="w-full space-y-6 flex flex-col items-start pt-10">
                <form id={deviceFormPrefix} onSubmit={form.handleSubmit(onSubmit)} className="w-full space-y-6">
                    <fieldset disabled={disable} className="w-full space-y-6 group">
                        <div className="flex flex-col md:flex-row gap-6 w-full">
                            <div className="w-full md:w-5/12">
                                <UsbDeviceMapping
                                    form={form}
                                    disabled={disable}
                                    resources={resources}
                                />
                            </div>
                            <div className="w-full md:w-7/12">
                                <DaqsMapping
                                    form={form}
                                    disabled={disable}
                                    resources={resources}
                                />
                            </div>
                        </div>
                    </fieldset>
                </form>
            </div>

        </div>
    );
});


const ContextButtons = observer((
    props: {
        onUpdate: (data: z.infer<typeof deviceFormSchema>) => Promise<void>
        variant?: "inspect" | "edit" | "add"
        handleNavigateToDevice: (variant: ("inspect" | "edit" | "add")) => void
        handleDelete: () => void
        form: UseFormReturn<any, any, any>
    }
) => {
    const {onUpdate, variant, handleNavigateToDevice, handleDelete, form} = props;

    const { isDirty } = useFormState({ control: form.control });

    if (variant === "add") {
        return (
            <ButtonGroup>
                <Button type="submit" form={deviceFormPrefix}>
                    <CheckCircle2 />
                    {en.devicePage.buttons.save}
                </Button>
                <Button
                    type="button"
                    variant="outline"
                    disabled={!isDirty}
                    onClick={() => form.reset()}
                >
                    <Undo2 className="size-4 mr-2" />
                </Button>
            </ButtonGroup>
        )
    }

    if (variant === "edit") {
        return (
            <ButtonGroup>
                <Button
                    type="button"
                    onClick={form.handleSubmit(onUpdate)}
                >
                    <CheckCircle2 />
                    {en.devicePage.buttons.save}
                </Button>
                <Button
                    onClick={() => handleNavigateToDevice("add")}
                >
                    <PlusCircle/>
                    {en.devicePage.buttons.add}
                </Button>
                <Button onClick={() => handleDelete()} className="bg-destructive">
                    <Trash2/>
                    {en.devicePage.buttons.delete}
                </Button>
                <Button
                    type="button"
                    variant="outline"
                    disabled={!isDirty}
                    onClick={() => form.reset()}
                >
                    <Undo2 className="size-4 mr-2" />
                </Button>
            </ButtonGroup>
        )
    }

    if (variant === "inspect") {
        return (
            <ButtonGroup>
                <Button onClick={() => handleNavigateToDevice("edit")}>
                    <PencilLine />
                    {en.devicePage.buttons.edit}
                </Button>
            </ButtonGroup>
        )
    }

    return null;
});



const DaqsMapping = observer((
    props: {
        form: UseFormReturn
        disabled: boolean
        resources: string[]
    }
) => {
    const { form, disabled, resources } = props;

    return (
        <Card className="shadow-none bg-transparent">
            <div className="flex items-center gap-2.5 mb-4">
                <div className="p-2 rounded-lg">
                    <Computer className="size-4" />
                </div>
                <div>
                    <CardTitle className="text-sm font-semibold">{en.devicePage.daqsSectionTitle}</CardTitle>
                    <CardDescription className="text text-sm">{en.devicePage.daqsSectionDescription}.</CardDescription>
                </div>
            </div>
            <CardContent className="space-y-8">

                <div className="flex gap-2 w-full">
                    <FieldLabel className="text-xs font-medium">
                        {en.devicePage.nameLabel}
                    </FieldLabel>
                    <Separator orientation="vertical" />
                    <Controller
                        name={deviceFormFields.logo}
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <div className="flex flex-col gap-1">
                                <Select
                                    value={field.value || "cpu"}
                                    onValueChange={field.onChange}
                                >
                                    <SelectTrigger
                                        aria-invalid={fieldState.invalid}
                                    >
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent align="start">
                                        <SelectGroup>
                                            {Object.entries(LogoMap).map(([key, IconComponent]) => (
                                                <SelectItem key={key} value={key}>
                                                    <div className="flex items-center gap-2">
                                                        <IconComponent className="size-4 shrink-0" />
                                                    </div>
                                                </SelectItem>
                                            ))}
                                        </SelectGroup>
                                    </SelectContent>
                                </Select>

                                {fieldState.error && (
                                    <span className="text-wrap font-medium text-destructive">
                                        {fieldState.error.message}
                                    </span>
                                )}
                            </div>
                        )}
                    />

                    <Controller
                        name={deviceFormFields.name}
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <div className="flex flex-col gap-1 flex-1">
                                <Input
                                    {...field}
                                    placeholder="DAQ6510"
                                    aria-invalid={fieldState.invalid}
                                />
                                {fieldState.error && (
                                    <span className="text-xs text-destructive">
                                        {fieldState.error.message}
                                     </span>
                                )}
                            </div>
                        )}
                    />
                </div>

                <Controller
                    name={deviceFormFields.resourceAddress}
                    control={form.control}
                    render={({ field, fieldState }) => (
                        <div className="flex gap-2 w-full">
                            <FieldLabel className="text-xs font-medium text-nowrap">
                                {en.devicePage.resourceAddress}
                            </FieldLabel>
                            <Separator orientation="vertical" />
                            <div className="flex flex-col gap-1 flex-1">
                                <Input
                                    {...field}
                                    placeholder="USB0::0x05E6::..."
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

                <SlotChannelRaw
                    form={form}
                    label={en.devicePage.voltage}
                    slotName={deviceFormFields.voltage_slot}
                    channelName={deviceFormFields.voltage_channel}
                    disabled={disabled}
                />
            </CardContent>
        </Card>
    );
});

const UsbDeviceMapping = observer((
    props: {
        form: UseFormReturn
        disabled: boolean
        resources: string[]
    }
) => {
    const {form, disabled, resources} = props;

    return (
        <Card className="shadow-none bg-transparent">
            <CardHeader className="border-b">
                <div className="flex items-center gap-2.5">
                    <div className="p-2 rounded-lg">
                        <Usb className="size-4" />
                    </div>
                    <div>
                        <CardTitle className="text-sm font-semibold">{en.devicePage.usbDeviceMappingTitle}</CardTitle>
                        <CardDescription className="text text-sm">{en.devicePage.usbDeviceMappingDescription}.</CardDescription>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="space-y-8">
                <Controller
                    name={deviceFormFields.port}
                    control={form.control}
                    render={({ field, fieldState }) => (
                        <div className="flex gap-2 w-full">
                            <FieldLabel className="text-xs font-medium text-nowrap">
                                {en.devicePage.resourceAddress}
                            </FieldLabel>
                            <Separator orientation="vertical" />
                            <div className="flex flex-col gap-1 flex-1">
                                <Input
                                    {...field}
                                    placeholder="USB0::0x05E6::..."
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
});

const SlotChannelRaw = observer((
    props: {
        form: UseFormReturn
        label: string,
        slotName: string,
        channelName: string,
        disabled: boolean
    }
) => {
    const {form, label, slotName, channelName, disabled} = props;

    return (
        <div className="flex flex-col md:flex-row items-start md:items-center justify-start">
            <label className="text-xs font-medium whitespace-nowrap w-1/5 shrink-0">
                {label}
            </label>

            <Separator orientation={"vertical"} />

            <Controller
                name={slotName}
                control={form.control}
                render={({ field, fieldState }) => (
                    <div className="flex flex-col pr-3">
                        <FieldLabel className="text-xs font-medium">
                            {en.devicePage.slot}
                        </FieldLabel>
                        <Select value={field.value} onValueChange={field.onChange} disabled={disabled}>
                            <SelectTrigger aria-invalid={fieldState.invalid}>
                                <SelectValue placeholder="Select"  />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="1">Slot 1</SelectItem>
                                <SelectItem value="2">Slot 2</SelectItem>
                            </SelectContent>
                        </Select>

                        {fieldState.error && (
                            <span className="text-wrap font-medium text-destructive">
                                        {fieldState.error.message}
                                    </span>
                        )}
                    </div>
                )}
            />
            <Controller
                name={channelName}
                control={form.control}
                render={({ field, fieldState }) => (
                    <div>
                        <FieldLabel className="text-xs font-medium">
                            Channel
                        </FieldLabel>
                        <div className="flex flex-col gap-1 flex-1">
                            <Input
                                {...field}
                                placeholder="np. 1"
                                aria-invalid={fieldState.invalid}
                                className="w-full"
                            />
                        </div>
                        {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </div>
                )}
            />
        </div>
    );
})


export default DeviceSettingsPage;

function useCallback(arg0: () => Promise<void>, arg1: (() => Promise<string[]>)[]) {
    throw new Error("Function not implemented.");
}
