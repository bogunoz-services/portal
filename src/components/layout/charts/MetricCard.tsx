import {observer} from "mobx-react-lite";
import {Card, CardContent, CardHeader, CardTitle} from "@/components/ui/card.tsx";
import LiveMultiChart from "@/components/layout/charts/LiveMultiChart.tsx";
import type { MetricSeries } from "@/containers/pages/daqs/DashboardPageContainer.tsx";

const SERIES_COLOR_COUNT = 5;

interface MetricCardProps {
    series: MetricSeries[];
    unit: string;
    title: string;

    windowSize: number;
    xMin: number | undefined;
    xMax: number | undefined;
    yMin: number | undefined;
    yMax: number | undefined;
}

const MetricCard = observer((props: MetricCardProps) => {
    const {series, unit, title, windowSize, xMin, xMax, yMin, yMax} = props;

    return (
        <Card className="gap-4 shadow-none">
            <CardHeader>
                <CardTitle className="text-xs font-medium tracking-wide text-muted-foreground">
                    {title}
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="flex flex-wrap items-baseline gap-x-10 gap-y-2">
                    {series.map((s, index) => (
                        <MetricValue
                            key={s.title}
                            label={s.title}
                            value={s.value}
                            unit={unit}
                            color={s.color ?? `var(--chart-${(index % SERIES_COLOR_COUNT) + 1})`}
                        />
                    ))}
                </div>
                <div className="w-full">
                    <LiveMultiChart
                        unit={unit}
                        series={series}
                        windowSize={windowSize}
                        xMin={xMin}
                        xMax={xMax}
                        yMin={yMin}
                        yMax={yMax}
                    />
                </div>
            </CardContent>
        </Card>
    );
})

const MetricValue = observer((
    props: {
        label: string;
        value: number | null;
        unit: string;
        color: string;
    }
) => {
    const {label, value, unit, color} = props;

    return (
        <span className="flex items-baseline gap-2 whitespace-nowrap">
            <span className="size-1.5 shrink-0 -translate-y-1 rounded-full" style={{backgroundColor: color}} />
            <span className="text-sm text-muted-foreground">{label}</span>
            <span className="text-2xl font-light tracking-tight tabular-nums">
                {value !== null ? value.toFixed(2) : "—"}
            </span>
            <span className="text-sm text-muted-foreground">{unit}</span>
        </span>
    );
});

export default MetricCard;
