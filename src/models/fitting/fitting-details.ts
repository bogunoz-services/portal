import type {Fitting} from "@/models/fitting/fitting.ts";
import type {ChartPoint} from "@/components/layout/charts/MultiLineChart.tsx";

// Punkty [częstotliwość Hz, wartość]
export interface FittingCurves {
    experiment: ChartPoint[];
    fit: ChartPoint[];
}

export interface FittingDetails extends Fitting {
    amplitude: FittingCurves;
    phase: FittingCurves;
}
