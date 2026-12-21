import {observer} from "mobx-react-lite";
import {useForm} from "react-hook-form";
import * as z from "zod";
import {zodResolver} from "@hookform/resolvers/zod";
import {useCallback, useEffect} from "react";
import {
    fittingsFormFields,
    type FittingsFormInput,
    fittingsFormSchema
} from "@/features/fittings/fittings-form-schema.ts";
import FittingsSettingsPage from "@/components/pages/fittings/FittingsSettingsPage.tsx";
import {en} from "@/text/en.ts";
import type {FittingsStoreInterface} from "@/stores/fittings-store.ts";
import type {FittingConfiguration} from "@/models/fitting/fitting-configuration.ts";
import {useNavigationHandler} from "@/roots/navigation-handler.ts";
import {formatFormNumber} from "@/lib/number-format.ts";


export interface FittingsSettingsPageContainerProps {
    fittingsStore: FittingsStoreInterface
}

const placeholders = en.fittingsSettingsPage.placeholders;

// Wartości startowe jak w ostatniej analizie (X31A: transduktor 50 nm, szkło, pasmo do 600 kHz)
const defaultValues: FittingsFormInput = {
    dataFile: undefined as unknown as File,
    sampleName: "",
    numberOfStarts: formatFormNumber(placeholders.numberOfStarts),
    alreadyNormalized: placeholders.alreadyNormalized,
    frequencyUnit: placeholders.frequencyUnit as FittingsFormInput["frequencyUnit"],
    maxFrequency: formatFormNumber(placeholders.maxFrequency),
    outlierThreshold: placeholders.outlierThreshold,
    l2: formatFormNumber(placeholders.l2),
    k1: formatFormNumber(placeholders.k1),
    l1: formatFormNumber(placeholders.l1),
    alfa1: formatFormNumber(placeholders.alfa1),
    k3: formatFormNumber(placeholders.k3),
    alfa3: formatFormNumber(placeholders.alfa3),
    r21: formatFormNumber(placeholders.r21),
    dPump: formatFormNumber(placeholders.dPump),
    anisotropy: formatFormNumber(placeholders.anisotropy),
    q: formatFormNumber(placeholders.q),
    c2: formatFormNumber(placeholders.c2),
    weight: formatFormNumber(placeholders.weight),
}

// "nor_31A_25C_3008.dat" -> "nor_31A_25C_3008"
const sampleNameFromFile = (file: File) => file.name.replace(/\.[^.]+$/, "");

const FittingsSettingsPageContainer = observer((props: FittingsSettingsPageContainerProps) => {
    const {fittingsStore} = props;

    const navigation = useNavigationHandler();

    const form = useForm<FittingsFormInput, unknown, z.infer<typeof fittingsFormSchema>>({
        resolver: zodResolver(fittingsFormSchema),
        defaultValues: {
            ...defaultValues,
            ...fittingsStore.getFormDraft(),
        }
    });

    // Plik zostaje w polu formularza tylko na tej stronie (input type="file" nie da się wypełnić z kodu)
    useEffect(() => {
        return () => {
            const {dataFile, ...draft} = form.getValues();
            fittingsStore.saveFormDraft(draft);
        };
    }, [fittingsStore, form]);

    const onSubmit = useCallback(async (data: z.infer<typeof fittingsFormSchema>) => {
        const configuration: FittingConfiguration = {
            sample_name: data.sampleName,
            n_start: data.numberOfStarts,

            l1: data.l1,
            k1: data.k1,
            alfa1: data.alfa1,

            l2: data.l2,
            rhoc2: data.c2,

            k3: data.k3,
            alfa3: data.alfa3,

            r21: data.r21,
            d_pump: data.dPump,
            Q: data.q,
            anisotropy: data.anisotropy,
            weight: data.weight,

            already_normalized: data.alreadyNormalized,
            frequency_unit: data.frequencyUnit,
            max_frequency: data.maxFrequency,
            outlier_threshold: data.outlierThreshold,
        };

        await fittingsStore.runFitting(configuration, data.dataFile, navigation.toFittingsDashboard);
    }, [fittingsStore, navigation]);

    // Przywraca parametry modelu, ale zostawia wybrany plik i nazwę próbki
    const onReset = useCallback(() => {
        const {dataFile, sampleName} = form.getValues();
        form.reset({...defaultValues, dataFile, sampleName});
    }, [form]);

    // Nazwa próbki z nazwy pliku, dopóki użytkownik nie wpisał własnej
    const onDataFileChange = useCallback((file: File | undefined) => {
        const sampleNameTouched = form.getFieldState(fittingsFormFields.sampleName as "sampleName").isDirty;
        if (file && (!sampleNameTouched || !form.getValues("sampleName"))) {
            form.setValue("sampleName", sampleNameFromFile(file), {shouldValidate: true});
        }
    }, [form]);

    return (
        <FittingsSettingsPage
            form={form}
            onSubmit={onSubmit}
            onReset={onReset}
            onDataFileChange={onDataFileChange}
            isRunning={fittingsStore.isFittingRunning()}
        />
    )
})

export default FittingsSettingsPageContainer;
