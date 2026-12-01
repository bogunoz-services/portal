import { observer } from "mobx-react-lite";
import MetricCard from "@/components/layout/charts/MetricCard.tsx";
import {Controller, type UseFormReturn} from "react-hook-form";
import {chartFormFields, type chartFormSchema} from "@/features/daqqs/chart-form.ts";
import * as z from "zod";
import type {MetricSeries} from "@/containers/pages/daqs/DashboardPageContainer.tsx";
import {chartFormPrefix} from "@/containers/pages/constants.ts";
import {Input} from "@/components/ui/input.tsx";
import {Button} from "@/components/ui/button.tsx";
import {en} from "@/text/en.ts";
import ChartForm from "@/components/layout/charts/ChartForm.tsx";

interface DashboardPageProps {
    form: UseFormReturn<any, any, any>
    onSubmit: (data: z.infer<typeof chartFormSchema>) => Promise<void>

    series_t: MetricSeries[];
    //series_tv: MetricSeries[];
    series_v: MetricSeries[];

    windowSize: number;
    xMin: number | undefined;
    xMax: number | undefined;
    yMin: number | undefined;
    yMax: number | undefined;
}

const DashboardPage = observer((props: DashboardPageProps) => {
    const {form, onSubmit, series_t, series_v, windowSize, xMin, xMax, yMin, yMax} = props;

    return (
        <>
            <div className="flex flex-col gap-4 pt-6">
                <ChartForm
                    form={form}
                    onSubmit={onSubmit}
                />
               {/* <MetricCard
                    title={en.dashboardPage.charts.thermocouple_vol}
                    unit="V"
                    series={series_tv}
                    windowSize={windowSize}
                    xMin={xMin}
                    xMax={xMax}
                    yMin={yMin}
                    yMax={yMax}
                />*/}
                <MetricCard
                    title={en.dashboardPage.charts.thermocouple_temp}
                    unit="°C"
                    series={series_t}
                    windowSize={windowSize}
                    xMin={xMin}
                    xMax={xMax}
                    yMin={yMin}
                    yMax={yMax}
                />
                <MetricCard
                    title={en.dashboardPage.charts.voltage}
                    unit="V"
                    series={series_v}
                    windowSize={windowSize}
                    xMin={xMin}
                    xMax={xMax}
                    yMin={yMin}
                    yMax={yMax}
                />
            </div>
        </>
    );
});



export default DashboardPage;