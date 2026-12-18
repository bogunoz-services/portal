import * as z from "zod";

export const fittingsFormFields = {
    dataFile: "dataFile",
    sampleName: "sampleName",
    numberOfStarts: "numberOfStarts",
    alreadyNormalized: "alreadyNormalized",
    frequencyUnit: "frequencyUnit",
    maxFrequency: "maxFrequency",
    outlierThreshold: "outlierThreshold",
    l2: "l2",
    k1: "k1",
    l1: "l1",
    alfa1: "alfa1",
    k3: "k3",
    alfa3: "alfa3",
    r21: "r21",
    dPump: "dPump",
    anisotropy: "anisotropy",
    q: "q",
    c2: "c2",
    weight: "weight",
}

export const frequencyUnits = ["Hz", "kHz", "MHz"] as const;

// Pola liczbowe wpisywane jako tekst, żeby dało się podać zapis naukowy (np. 2.7e6)
const positiveNumber = z.coerce.number({error: "Enter a number"}).positive("Must be greater than 0");

// Puste pole = brak wartości (ptr-service użyje wtedy swojej domyślnej albo wyłączy opcję)
const optionalPositiveNumber = z.preprocess(
    (value) => (value === "" || value === null ? undefined : value),
    positiveNumber.optional(),
);

export const fittingsFormSchema = z.object({
    dataFile: z.file({error: "Data file is required"}).min(1, "Data file is empty"),
    sampleName: z.string().trim().min(1, "Sample name is required"),
    numberOfStarts: z.coerce.number().int("Must be a whole number").min(1, "The minimum number of starts is 1").max(20, "The maximum number of starts is 20"),
    alreadyNormalized: z.boolean(),
    frequencyUnit: z.enum(frequencyUnits),
    maxFrequency: optionalPositiveNumber,
    outlierThreshold: optionalPositiveNumber,
    l2: positiveNumber,
    k1: positiveNumber,
    l1: positiveNumber,
    alfa1: positiveNumber,
    k3: positiveNumber,
    alfa3: positiveNumber,
    r21: positiveNumber,
    dPump: positiveNumber,
    anisotropy: positiveNumber,
    q: positiveNumber,
    c2: positiveNumber,
    weight: positiveNumber,
});

export type FittingsFormSchema = z.infer<typeof fittingsFormSchema>;
export type FittingsFormInput = z.input<typeof fittingsFormSchema>;
