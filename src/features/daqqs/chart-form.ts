import * as z from "zod";

export const chartFormFields = {
    windowSize: "windowSize",
    xMin: "xMin",
    xMax: "xMax",
    yMin: "yMin",
    yMax: "yMax",
}

export const chartFormSchema = z.object({
    windowSize: z.string(),
    xMin: z.string(),
    xMax: z.string(),
    yMin: z.string(),
    yMax: z.string(),
});

export type FormSchema = z.infer<typeof chartFormSchema>;