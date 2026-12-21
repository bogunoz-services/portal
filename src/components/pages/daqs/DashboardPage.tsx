import { observer } from "mobx-react-lite";
import {Activity} from "lucide-react";
import MetricCard from "@/components/layout/charts/MetricCard.tsx";
import type {MetricSeries} from "@/containers/pages/daqs/DashboardPageContainer.tsx";
import {Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle} from "@/components/ui/empty.tsx";
import {Spinner} from "@/components/ui/spinner.tsx";
import {ToggleGroup, ToggleGroupItem} from "@/components/ui/toggle-group.tsx";
import {chartWindows, type ChartWindow} from "@/features/daqqs/chart-window.ts";
import {formatSignificant} from "@/lib/number-format.ts";
import {en} from "@/text/en.ts";

const formatTemperature = (value: number) => value.toFixed(2);
// sygnał bywa rzędu mV, więc dwa miejsca po przecinku pokazywałyby 0.00
const formatVoltage = (value: number) => formatSignificant(value);

interface DashboardPageProps {
    deviceName: string | null;
    isStarted: boolean;
    hasMeasurements: boolean;

    chartWindow: ChartWindow;
    onChartWindowChange: (window: ChartWindow) => void;

    series_t: MetricSeries[];
    series_v: MetricSeries[];
}

const DashboardPage = observer((props: DashboardPageProps) => {
    const {deviceName, isStarted, hasMeasurements, chartWindow, onChartWindowChange, series_t, series_v} = props;
    const status = isStarted ? en.dashboardPage.status.measuring
        : hasMeasurements ? en.dashboardPage.status.stopped
        : en.dashboardPage.status.idle;

    return (
        <div className="flex flex-1 flex-col gap-4 pt-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="min-w-0 space-y-0.5">
                    <h1 className="truncate text-lg font-semibold">{deviceName ?? en.deviceSwitcher.noDevice}</h1>
                    <p className="text-xs text-muted-foreground">{status}</p>
                </div>
                {hasMeasurements && (
                    <ToggleGroup
                        type="single"
                        variant="outline"
                        value={chartWindow}
                        // kliknięcie wybranego okna zwraca pusty tekst, a jedno okno musi być zawsze wybrane
                        onValueChange={(value) => value && onChartWindowChange(value as ChartWindow)}
                        aria-label={en.dashboardPage.windowLabel}
                    >
                        {(Object.keys(chartWindows) as ChartWindow[]).map((key) => (
                            <ToggleGroupItem key={key} value={key} className="bg-card px-3">
                                {en.dashboardPage.windows[key]}
                            </ToggleGroupItem>
                        ))}
                    </ToggleGroup>
                )}
            </div>
            {hasMeasurements ? (
                <>
                    <MetricCard
                        title={en.dashboardPage.charts.temperature}
                        unit="°C"
                        formatValue={formatTemperature}
                        series={series_t}
                        windowMs={chartWindows[chartWindow]}
                    />
                    <MetricCard
                        title={en.dashboardPage.charts.voltage}
                        unit="V"
                        formatValue={formatVoltage}
                        series={series_v}
                        windowMs={chartWindows[chartWindow]}
                    />
                </>
            ) : (
                <DashboardEmpty isStarted={isStarted} hasDevice={deviceName !== null} />
            )}
        </div>
    );
});

const DashboardEmpty = observer((props: {
    isStarted: boolean
    hasDevice: boolean
}) => {
    const {isStarted, hasDevice} = props;
    const texts = isStarted ? en.dashboardPage.empty.waiting
        : hasDevice ? en.dashboardPage.empty.ready
        : en.dashboardPage.empty.noDevice;

    return (
        <Empty className="border border-dashed">
            <EmptyHeader>
                <EmptyMedia variant="icon">{isStarted ? <Spinner /> : <Activity />}</EmptyMedia>
                <EmptyTitle>{texts.title}</EmptyTitle>
                <EmptyDescription>{texts.description}</EmptyDescription>
            </EmptyHeader>
        </Empty>
    );
});

export default DashboardPage;
