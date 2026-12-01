import {observer} from "mobx-react-lite";
import {Card, CardContent, CardHeader} from "@/components/ui/card.tsx";
import LiveMultiChart from "@/components/layout/charts/LiveMultiChart.tsx";
import type { MetricSeries } from "@/containers/pages/daqs/DashboardPageContainer.tsx";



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
        <Card className="gap-4 bg-transparent">
            <CardHeader className="flex items-center justify-between">
                <span className="text-xs font-medium tracking-wide text-muted-foreground/80">
                    {title}
                </span>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="flex flex-wrap items-baseline gap-x-8 gap-y-2">
                    {series.map(s => (
                        <span key={s.title} className="whitespace-nowrap text-xl font-light tracking-tight tabular-nums">
                {s.title}: {s.value !== null ? s.value.toFixed(2) : "—"}
                            <span className="ml-1.5 text-sm font-normal tracking-normal text-muted-foreground/70">
                    {unit}
                </span>
            </span>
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



export default MetricCard;