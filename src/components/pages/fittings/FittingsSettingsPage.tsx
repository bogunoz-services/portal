import { observer } from "mobx-react-lite";
import {Card, CardContent} from "@/components/ui/card.tsx";
import {Braces, Layers, type LucideIcon, NotebookPen, Ruler, Waves} from "lucide-react";
import {Separator} from "@/components/ui/separator.tsx";
import {en} from "@/text/en.ts";
import {deviceFormPrefix} from "@/containers/pages/constants.ts";
import {Controller, type UseFormReturn} from "react-hook-form";
import * as z from "zod";
import {Input} from "@/components/ui/input.tsx";
import {FieldLabel} from "@/components/ui/field.tsx";
import {fittingsFormFields, fittingsFormSchema} from "@/features/fittings/fittings-form-schema.ts";
import {cn} from "cn";
import SectionHeader from "@/components/layout/page/SectionHeader.tsx";

export type FittingsFormValues = z.infer<typeof fittingsFormSchema>;

interface FittingsSettingsPageProps {
    form: UseFormReturn<any, any, any>
    onSubmit: (data: z.infer<typeof fittingsFormSchema>) => Promise<void>
}

const FittingsSettingsPage = observer((props: FittingsSettingsPageProps) => {
    const {form, onSubmit} = props;

    return (
        <div className="flex flex-col gap-4 pt-6">

            <div className="w-full space-y-6 flex flex-col items-start">
                <form id={deviceFormPrefix} onSubmit={form.handleSubmit(onSubmit)} className="w-full space-y-6">
                    <fieldset className="w-full space-y-6 group">
                        <div className="flex flex-col md:flex-row gap-6 w-full">
                            <div className="w-full md:w-5/12">
                                <PTRForwardModels
                                    form={form}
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

const PTRForwardModels = observer((props: {
    form: UseFormReturn<any, any, any>
}) => {
    const {form} = props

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
                                    {...field} // zawiera ref, name, onBlur (bez value)
                                    onChange={(e) => onChange(e.target.files)} // przekazujemy pliki do react-hook-form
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

const PTRField = observer((props: {
    form: UseFormReturn<any>;
    name: keyof typeof fittingsFormFields
}) => {
    const {form, name} = props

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
                        placeholder={en.fittingsSettingsPage.placeholders[name].toString()}
                        {...field}
                        aria-invalid={fieldState.invalid}
                    />
                    {fieldState.error && (
                        <span className="text-xs text-destructive">{fieldState.error.message}</span>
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
    fields: { name: keyof typeof fittingsFormFields }[]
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
        title: en.fittingsSettingsPage.ptGroup.l3Params,
        icon: Layers,
        gridClassName: "sm:grid-cols-2",
        fields: [{ name: "k3" }, { name: "alfa3" }],
    },
    {
        title:  en.fittingsSettingsPage.ptGroup.flowAndMaterial,
        icon: Waves,
        gridClassName: "sm:grid-cols-2",
        fields: [{ name: "r21" }, { name: "anisotropy" }, { name: "q" }, { name: "c2" }],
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