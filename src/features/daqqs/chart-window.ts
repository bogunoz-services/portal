const MINUTE_MS = 60_000;

// Długość okna wykresów na żywo; null = cały pomiar
export const chartWindows = {
    oneMinute: MINUTE_MS,
    fiveMinutes: 5 * MINUTE_MS,
    fifteenMinutes: 15 * MINUTE_MS,
    all: null,
} as const;

export type ChartWindow = keyof typeof chartWindows;
