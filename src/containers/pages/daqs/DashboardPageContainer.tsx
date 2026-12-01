import {observer} from "mobx-react-lite";
import type {ExperimentStoreInterface} from "@/stores/experiment-store.ts";
import {useEffect, useState} from "react";
import {chartFormSchema} from "@/features/daqqs/chart-form.ts";
import {z} from "zod";
import {useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import type {LineSeries} from "@/components/layout/charts/LiveChart.tsx";
import { en } from "@/text/en.ts";
import DashboardPage from "@/components/pages/daqs/DashboardPage.tsx";

export interface MetricSeries extends LineSeries {
    title: string;
    value: number | null;
}

interface DashboardPageContainerProps {
    experimentStore: ExperimentStoreInterface;
}

const DashboardPageContainer = observer((props: DashboardPageContainerProps) => {
    const {experimentStore} = props;
    const [windowSize, setWindowSize] = useState<number>(60);
    const [xMin, setXMin] = useState<number | undefined>(undefined);
    const [xMax, setXMax] = useState<number | undefined>(undefined);
    const [yMin, setYMin] = useState<number | undefined>(undefined);
    const [yMax, setYMax] = useState<number | undefined>(undefined);


    const isStarted = experimentStore.isMeasurementStarted();

    useEffect(() => {
        if (!isStarted) return;

        const reload = async () => {
        }

        return experimentStore.startPoolingMeasurement();
    }, [experimentStore, isStarted]);

    const measurements = experimentStore.getMeasurements();
    const last = measurements.at(-1);

    const form = useForm<z.infer<typeof chartFormSchema>>({
        resolver: zodResolver(chartFormSchema),
        defaultValues: {
            windowSize: "",
            xMax: "",
            xMin: "",
            yMax: "",
            yMin: ""
        }
    });


    const toNum = (v: string) => v.trim() === "" ? undefined : Number(v.replace(",", "."));

    const onSubmit = async (data: z.infer<typeof chartFormSchema>) => {
        console.log("submit", data);
        setWindowSize(toNum(data.windowSize) ?? 60);
        setXMin(toNum(data.xMin));
        setXMax(toNum(data.xMax));
        setYMin(toNum(data.yMin));
        setYMax(toNum(data.yMax));
    };

    return (
        <DashboardPage
            form={form}
            onSubmit={onSubmit}

           /* series_tv={[
                {
                    value: last?.ref_voltage_e ?? null,
                    title: en.dashboardPage.charts.thermocouple_1,
                    name: en.dashboardPage.charts.thermocouple_1,
                    data: measurements.map(m => m.ref_voltage_e),
                },
                {
                    value: last?.ref_voltage_w ?? null,
                    title: en.dashboardPage.charts.thermocouple_2,
                    name: en.dashboardPage.charts.thermocouple_2,
                    data: measurements.map(m => m.ref_voltage_w),
                }
            ]}*/

            series_t={[
                {
                    value: last?.temperature_e ?? null,
                    title: en.dashboardPage.charts.thermocouple_1,
                    name: en.dashboardPage.charts.thermocouple_1,
                    data: measurements.map(m => m.temperature_e),
                },
                {
                    value: last?.temperature_w ?? null,
                    title: en.dashboardPage.charts.thermocouple_2,
                    name: en.dashboardPage.charts.thermocouple_2,
                    data: measurements.map(m => m.temperature_w),
                }
            ]}

            series_v={[
                {
                    value: last?.voltage ?? null,
                    title: en.dashboardPage.charts.voltage,
                    name: en.dashboardPage.charts.voltage,
                    data: measurements.map(m => m.voltage),
                },
            ]}

            windowSize={windowSize}
            xMin={xMin}
            xMax={xMax}
            yMin={yMin}
            yMax={yMax}
        />
    )
});

export default DashboardPageContainer;