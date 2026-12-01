import {chartFormFields, type chartFormSchema} from "@/features/daqqs/chart-form.ts";
import {observer} from "mobx-react-lite";
import {Controller, type UseFormReturn} from "react-hook-form";
import * as z from "zod";
import {chartFormPrefix} from "@/containers/pages/constants.ts";
import {Input} from "@/components/ui/input.tsx";
import {Button} from "@/components/ui/button.tsx";
import {en} from "@/text/en.ts";

const inputs = [
    {name: chartFormFields.windowSize, label: "Window Size"},
    {name: chartFormFields.xMin, label: "X min"},
    {name: chartFormFields.xMax, label: "X max"},
    {name: chartFormFields.yMin, label: "Y min"},
    {name: chartFormFields.yMax, label: "Y max"},
];

interface ChartFormProps {
    form: UseFormReturn<any, any, any>
    onSubmit: (data: z.infer<typeof chartFormSchema>) => Promise<void>
}

const ChartForm = observer((props: ChartFormProps) => {
    const {form, onSubmit} = props;

    return (
        <form
            id={chartFormPrefix}
            onSubmit={form.handleSubmit(onSubmit)}
            className="flex flex-wrap items-start gap-2 pt-10 pb-5"
        >
            {inputs.map(({name, label}) => (
                <Controller
                    key={name}
                    name={name}
                    control={form.control}
                    render={({field, fieldState}) => (
                        <div className="relative w-20">
                            <Input
                                {...field}
                                inputMode="decimal"
                                placeholder={label}
                                aria-label={label}
                                aria-invalid={fieldState.invalid}
                            />
                            {fieldState.error && (
                                <span className="absolute top-full left-0 w-max max-w-40 text-xs text-destructive">
                                    {fieldState.error.message}
                                </span>
                            )}
                        </div>
                    )}
                />
            ))}
            <Button type="submit" disabled={form.formState.isSubmitting}>
                {en.dashboardPage.buttons.apply}
            </Button>
        </form>
    );
});

export default ChartForm;