import {observer} from "mobx-react-lite";
import {useMemo} from "react";
import EChartsReact from "echarts-for-react";
import {getChartTheme} from "@/lib/chart-theme.ts";
import { useThemeVersion } from "@/hooks/use-theme-version";

export type ChartPoint = [number, number];

export interface ChartSeries {
    name: string;
    data: ChartPoint[];
    color?: string;
}

interface MultiLineChartProps {
    unit: string;
    series: ChartSeries[];
    xUnit?: string;
    xScale?: "value" | "log";   // <-- nowe
    minimal?: boolean;
    height?: number;
}

const MultiLineChart = observer((props: MultiLineChartProps) => {
    const themeVersion = useThemeVersion();

    const option = useMemo(() => {
        const theme = getChartTheme();

        return {
            legend: props.minimal ? { show: false } : {
                top: 0,
                right: 0,
                icon: "roundRect",
                itemWidth: 10,
                itemHeight: 10,
                textStyle: { color: theme.textColor, fontFamily: theme.fontFamily },
            },
            tooltip: {
                trigger: "axis",
                backgroundColor: theme.tooltipBackground,
                borderColor: theme.tooltipBorder,
                textStyle: { color: theme.tooltipText, fontFamily: theme.fontFamily, fontSize: 12 },
                valueFormatter: (v: number) => `${v} ${props.unit}`,
            },
            grid: props.minimal
                ? { top: 4, right: 4, bottom: 4, left: 4 }
                : { top: 40, right: 16, bottom: 24, left: 48 },
            xAxis: {
                type: props.xScale ?? "value",
                logBase: 10,                         // ignorowane dla "value"
                show: !props.minimal,
                scale: props.xScale !== "log",       // scale dotyczy tylko osi liniowej
                name: props.xUnit,
                nameTextStyle: { color: theme.textColor },
                axisLine: { lineStyle: { color: theme.axisLineColor } },
                axisTick: { show: false },
                axisLabel: { color: theme.textColor },
                splitLine: { show: false },
            },
            yAxis: {
                type: "value",
                show: !props.minimal,
                scale: true,
                name: props.unit,
                nameTextStyle: { color: theme.textColor },
                axisLabel: { color: theme.textColor },
                splitLine: {
                    lineStyle: {
                        color: theme.gridColor,
                        type: "dashed",
                        width: 1,
                        opacity: 0.50,
                    },
                },
            },
            series: props.series.map((s, i) => ({
                name: s.name,
                type: "line",
                data: s.data,
                color: s.color ?? theme.seriesColors[i % theme.seriesColors.length],
                smooth: false,              // proste odcinki między punktami
                symbol: "circle",           // kształt punktu
                symbolSize: 5,
                showSymbol: !props.minimal, // w trybie minimal bez punktów
                lineStyle: { width: 2 },
            })),
            backgroundColor: "transparent",
        };
    }, [props.series, props.unit, props.xUnit, props.minimal, themeVersion, props.xScale]);

    return (
        <EChartsReact
            option={option}
            notMerge
            style={{ width: "100%", height: `${props.height ?? 250}px` }}
        />
    );
});

export default MultiLineChart;