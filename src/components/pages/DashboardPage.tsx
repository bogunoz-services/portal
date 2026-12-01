import { en } from "@/text/en";
import { observer } from "mobx-react-lite";
import MetricCard from "@/components/layout/charts/MetricCard.tsx";

export interface MetricData {
    value: number | null;
    isStable: boolean;
    data: number[];
}

interface DashboardPageProps {
    t1_v: MetricData;
    t2_v: MetricData
    t1_t: MetricData;
    t2_t: MetricData
    voltage: MetricData;
}

const DashboardPage = observer((props: DashboardPageProps) => {
    const {t1_v, t2_v, t1_t, t2_t, voltage} = props;

    return (
        <>
            <div className="grid grid-cols-1 gap-4 pt-6 lg:grid-cols-2">
                <MetricCard
                    title={en.dashboardPage.charts.thermocouple_1_vol}
                    value={t1_v.value}
                    unit="V"
                    isStable={t1_v.isStable}
                    data={t1_v.data}
                />

                <MetricCard
                    title={en.dashboardPage.charts.thermocouple_2_vol}
                    value={t2_v.value}
                    unit="V"
                    isStable={t2_v.isStable}
                    data={t2_v.data}
                />
                <MetricCard
                    title={en.dashboardPage.charts.thermocouple_1_temp}
                    value={t1_t.value}
                    unit="°C"
                    isStable={t1_t.isStable}
                    data={t1_t.data}
                />

                <MetricCard
                    title={en.dashboardPage.charts.thermocouple_2_temp}
                    value={t2_t.value}
                    unit="°C"
                    isStable={t2_t.isStable}
                    data={t2_t.data}
                />

                <div className="lg:col-span-2">
                    <MetricCard
                        title={en.dashboardPage.charts.voltage}
                        value={voltage.value}
                        unit="V"
                        isStable={true}
                        data={voltage.data}
                    />
                </div>
            </div>
        </>
    );
});



export default DashboardPage;