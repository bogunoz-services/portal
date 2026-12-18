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
    fitToData?: boolean;   // zakres osi od min do max danych zamiast zaokrąglenia do "ładnych" wartości
}

// Margines osi y jako ułamek rozpiętości danych, żeby skrajne punkty nie leżały na krawędzi
const Y_PADDING = 0.05;

// Etykiety osi przy zakresie z danych bywają długie (np. 0.03832968), więc 3 cyfry znaczące
const formatAxisValue = (value: number) => Number(value.toPrecision(3)).toString();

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
                axisLabel: props.fitToData
                    ? { color: theme.textColor, formatter: formatAxisValue }
                    : { color: theme.textColor },
                splitLine: { show: false },
                ...(props.fitToData ? {
                    min: (extent: { min: number }) => extent.min,
                    max: (extent: { max: number }) => extent.max,
                } : {}),
            },
            yAxis: {
                type: "value",
                show: !props.minimal,
                scale: true,
                name: props.unit,
                nameTextStyle: { color: theme.textColor },
                axisLabel: props.fitToData
                    ? { color: theme.textColor, formatter: formatAxisValue }
                    : { color: theme.textColor },
                ...(props.fitToData ? {
                    min: (extent: { min: number; max: number }) => extent.min - (extent.max - extent.min) * Y_PADDING,
                    max: (extent: { min: number; max: number }) => extent.max + (extent.max - extent.min) * Y_PADDING,
                } : {}),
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
    }, [props.series, props.unit, props.xUnit, props.minimal, themeVersion, props.xScale, props.fitToData]);

    return (
        <EChartsReact
            option={option}
            notMerge
            style={{ width: "100%", height: `${props.height ?? 250}px` }}
        />
    );
});

export default MultiLineChart;