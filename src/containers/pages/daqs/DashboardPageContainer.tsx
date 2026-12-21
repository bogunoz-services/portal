import {observer} from "mobx-react-lite";
import type {ExperimentStoreInterface} from "@/stores/experiment-store.ts";
import {useState} from "react";
import type {LineSeries} from "@/components/layout/charts/LiveMultiChart.tsx";
import type {ChartPoint} from "@/components/layout/charts/MultiLineChart.tsx";
import type {ExperimentMeasurements} from "@/models/experiment/experiment-measurement.ts";
import type {ChartWindow} from "@/features/daqqs/chart-window.ts";
import { en } from "@/text/en.ts";
import DashboardPage from "@/components/pages/daqs/DashboardPage.tsx";

export interface MetricSeries extends LineSeries {
    value: number | null;
}

interface DashboardPageContainerProps {
    experimentStore: ExperimentStoreInterface;
}

type MeasurementValue = "temperature_e" | "temperature_w" | "voltage";

const toSeries = (name: string, measurements: ExperimentMeasurements[], key: MeasurementValue): MetricSeries => ({
    name,
    value: measurements.at(-1)?.[key] ?? null,
    // czas przychodzi z JSON jako tekst
    data: measurements.map((m): ChartPoint => [new Date(m.time).getTime(), m[key]]),
});

const DashboardPageContainer = observer((props: DashboardPageContainerProps) => {
    const {experimentStore} = props;
    const [chartWindow, setChartWindow] = useState<ChartWindow>("oneMinute");

    const isStarted = experimentStore.isMeasurementStarted();

    const measurements = experimentStore.getMeasurements();
    const charts = en.dashboardPage.charts;

    return (
        <DashboardPage
            deviceName={experimentStore.getSelectedDevice()?.name ?? null}
            isStarted={isStarted}
            hasMeasurements={measurements.length > 0}

            chartWindow={chartWindow}
            onChartWindowChange={setChartWindow}

            series_t={[
                toSeries(charts.thermocouple_1, measurements, "temperature_e"),
                toSeries(charts.thermocouple_2, measurements, "temperature_w"),
            ]}
            series_v={[
                toSeries(charts.voltage, measurements, "voltage"),
            ]}
        />
    )
});

export default DashboardPageContainer;
