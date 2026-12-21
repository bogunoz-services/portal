import {
    columnVisibilityFeature,
    createCoreRowModel, createPaginatedRowModel,
    createSortedRowModel, rowPaginationFeature,
    rowSelectionFeature,
    rowSortingFeature,
    tableFeatures
} from "@tanstack/react-table";
import {z} from "zod";

export const fittingsTableFeatures = tableFeatures({
    columnVisibilityFeature,
    rowPaginationFeature,
    rowSelectionFeature,
    rowSortingFeature,
    paginatedRowModel: createPaginatedRowModel(),
    sortedRowModel: createSortedRowModel(),
    coreRowModel: createCoreRowModel(),
});

export const fittingsTableColumns = {
    time: "time",
    sampleName: "sampleName",
    user: "user",
    anisotropyRatio: "anisotropyRatio",
    k2: "k2",
    r32: "r32",
    k3: "k3",
    kParallel: "kParallel",
    r2Amp: "r2Amp",
    r2Phase: "r2Phase",
    resNorm: "resNorm",
}

// Kolumny ukryte na start, żeby jakość dopasowania (R²) mieściła się bez przewijania.
// Użytkownik widzi ich liczbę przy przycisku "Columns" i może je włączyć
export const fittingsHiddenColumns = {
    [fittingsTableColumns.anisotropyRatio]: false,
    [fittingsTableColumns.k3]: false,
    [fittingsTableColumns.kParallel]: false,
    [fittingsTableColumns.resNorm]: false,
}

// Id filtrów rozumiane przez ptr-platform-service (POST /api/v1/fittings/list-fittings)
export const fittingsFilters = {
    time: "time",
    sample: "sample",
    user: "user",
    k2: "k2",
    r32: "r32",
    r2Amp: "r2Amp",
    r2Phase: "r2Phase",
    resNorm: "resNorm",
}

export const fittingsUserSchema = z.object({
    uid: z.string(),
    displayName: z.string(),
    avatarUrl: z.string().nullable(),   // URL zdjęcia z Twojego storage, null = brak
});

export const fittingsTableSchema = z.object({
    hash: z.string(),
    time: z.string(),
    sampleName: z.string(),
    user: fittingsUserSchema,
    anisotropyRatio: z.number(),
    k2: z.number(),
    r32: z.number(),
    k3: z.number(),
    kParallel: z.number(),
    r2Amp: z.number(),
    r2Phase: z.number(),
    resNorm: z.number(),
})