import type {ReactNode} from "react";
import {observer} from "mobx-react-lite";
import {Controller, type ControllerRenderProps, type UseFormReturn} from "react-hook-form";
import {Field, FieldDescription, FieldError, FieldLabel, FieldTitle} from "@/components/ui/field.tsx";

export interface FormFieldControl {
    field: ControllerRenderProps<any, string>;
    id: string;
    invalid: boolean;
}

interface FormFieldProps {
    form: UseFormReturn<any, any, any>
    // prefiks formularza (constants.ts), żeby id pól były unikalne na stronie
    formPrefix: string;
    name: string;
    label: string;
    hint?: string;
    // podgląd: wartość jako zwykły tekst zamiast zablokowanego pola
    readOnly?: boolean;
    renderValue?: (value: string) => ReactNode;
    children: (control: FormFieldControl) => ReactNode;
}

// Wspólny układ pola: etykieta nad kontrolką, pod nią błąd albo podpowiedź
const FormField = observer((props: FormFieldProps) => {
    const {form, formPrefix, name, label, hint, readOnly = false, renderValue, children} = props;
    const id = `${formPrefix}-${name}`;

    return (
        <Controller
            name={name}
            control={form.control}
            render={({ field, fieldState }) => {
                if (readOnly) {
                    return (
                        <Field>
                            <FieldTitle className="font-normal text-muted-foreground">{label}</FieldTitle>
                            <div className="text-sm break-all">
                                {field.value ? (renderValue?.(field.value) ?? field.value) : "–"}
                            </div>
                        </Field>
                    );
                }

                return (
                    <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={id}>{label}</FieldLabel>
                        {children({field, id, invalid: fieldState.invalid})}
                        {fieldState.invalid
                            ? <FieldError errors={[fieldState.error]} />
                            : hint && <FieldDescription>{hint}</FieldDescription>}
                    </Field>
                );
            }}
        />
    );
});

export default FormField;
