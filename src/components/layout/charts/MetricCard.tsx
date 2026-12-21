import {observer} from "mobx-react-lite";
import {useState} from "react";
import {Card} from "@/components/ui/card.tsx";
import LiveMultiChart from "@/components/layout/charts/LiveMultiChart.tsx";
import AxisRangePopover from "@/components/layout/charts/AxisRangePopover.tsx";
import type { MetricSeries } from "@/containers/pages/daqs/DashboardPageContainer.tsx";
import type {RangeValue} from "@/models/filter/filter-value.ts";

const SERIES_COLOR_COUNT = 5;

interface MetricCardProps {
    series: MetricSeries[];
    unit: string;
    title: string;
    formatValue: (value: number) => string;
    windowMs: number | null;
}

const MetricCard = observer((props: MetricCardProps) => {
    const {series, unit, title, formatValue, windowMs} = props;
    const [yRange, setYRange] = useState<RangeValue | undefined>(undefined);

    return (
        <Card className="flex min-h-72 flex-1 flex-col gap-2 p-4 shadow-none">
            <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                    <h2 className="text-xs font-medium tracking-wide text-muted-foreground">{title}</h2>
                    <div className="flex flex-wrap items-baseline gap-x-10 gap-y-2">
                        {series.map((s, index) => (
                            <MetricValue
                                key={s.name}
                                // przy jednej serii jej nazwa powtarzałaby tytuł karty
                                label={series.length > 1 ? s.name : undefined}
                                value={s.value}
                                formatValue={formatValue}
                                unit={unit}
                                color={s.color ?? `var(--chart-${(index % SERIES_COLOR_COUNT) + 1})`}
                            />
                        ))}
                    </div>
                </div>
                <AxisRangePopover unit={unit} value={yRange} onChange={setYRange} />
            </div>
            {/* wykres wypełnia resztę karty; absolute, bo ECharts potrzebuje rodzica o znanej wysokości */}
            <div className="relative min-h-0 flex-1">
                <div className="absolute inset-0">
                    <LiveMultiChart
                        unit={unit}
                        series={series}
                        formatValue={formatValue}
                        windowMs={windowMs}
                        yRange={yRange}
                    />
                </div>
            </div>
        </Card>
    );
})

const MetricValue = observer((
    props: {
        label?: string;
        value: number | null;
        formatValue: (value: number) => string;
        unit: string;
        color: string;
    }
) => {
    const {label, value, formatValue, unit, color} = props;

    return (
        <span className="flex items-baseline gap-2 whitespace-nowrap">
            <span className="size-1.5 shrink-0 -translate-y-1 rounded-full" style={{backgroundColor: color}} />
            {label && <span className="text-sm text-muted-foreground">{label}</span>}
            <span className="text-2xl font-light tracking-tight tabular-nums">
                {value !== null ? formatValue(value) : "—"}
            </span>
            <span className="text-sm text-muted-foreground">{unit}</span>
        </span>
    );
});

export default MetricCard;
