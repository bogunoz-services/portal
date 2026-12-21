import {observer} from "mobx-react-lite";
import {useEffect, useMemo, useRef} from "react";
import EChartsReact, {type EChartsInstance} from "echarts-for-react";
import {format} from "date-fns";
import {getChartTheme} from "@/lib/chart-theme.ts";
import {useThemeVersion} from "@/hooks/use-theme-version.ts";
import {formatAxisNumber} from "@/lib/number-format.ts";
import type {ChartPoint} from "@/components/layout/charts/MultiLineChart.tsx";
import type {RangeValue} from "@/models/filter/filter-value.ts";

const UPDATE_MS = 1000;   // tyle co POLL_INTERVAL_MS_MEASUREMENT
const MIN_SPAN_MS = 10_000;   // na początku pomiaru oś nie zwęża się do jednej sekundy

export interface LineSeries {
    name: string;      // musi być unikalna
    data: ChartPoint[];   // [czas w ms, wartość]
    color?: string;
}

interface LiveMultiChartProps {
    unit: string;
    series: LineSeries[];
    formatValue: (value: number) => string;
    // długość widocznego okna; null = cały pomiar
    windowMs: number | null;
    yRange?: RangeValue;
}

const formatTime = (value: number) => format(value, "HH:mm:ss");

// Okno kończy się na ostatnim odczycie; dopóki pomiar jest krótszy od okna, zaczyna się od pierwszego
const getXRange = (series: LineSeries[], windowMs: number | null) => {
    const first = Math.min(...series.flatMap(s => s.data.slice(0, 1).map(([time]) => time)));
    const last = Math.max(...series.flatMap(s => s.data.slice(-1).map(([time]) => time)));
    if (!Number.isFinite(first) || !Number.isFinite(last)) return {min: undefined, max: undefined};

    const max = Math.max(last, first + (windowMs ?? MIN_SPAN_MS));
    return {min: windowMs === null ? first : max - windowMs, max};
};

// Punkty z okna i jeden przed nim, żeby linia dochodziła do krawędzi
const visiblePoints = (data: ChartPoint[], min: number | undefined): ChartPoint[] => {
    if (min === undefined) return data;
    const index = data.findIndex(([time]) => time >= min);
    return index === -1 ? data.slice(-1) : data.slice(Math.max(index - 1, 0));
};

const LiveMultiChart = observer((props: LiveMultiChartProps) => {
    const chartRef = useRef<EChartsInstance | null>(null);
    const themeVersion = useThemeVersion();
    const theme = getChartTheme();

    const x = getXRange(props.series, props.windowMs);

    // liczone w trakcie renderu, żeby observer śledził zmiany we wszystkich tablicach
    const update = {
        xAxis: {min: x.min ?? null, max: x.max ?? null},
        // null przywraca automatyczny zakres (undefined zostawiłby poprzednią wartość)
        yAxis: {min: props.yRange?.min ?? null, max: props.yRange?.max ?? null},
        series: props.series.map((s, index) => ({
            id: s.name,
            name: s.name,
            type: "line",
            symbol: "none",
            // przy długim pomiarze rysujemy tyle punktów, ile widać, z zachowaniem kształtu
            sampling: "lttb",
            lineStyle: {width: 2},
            color: s.color ?? theme.seriesColors[index % theme.seriesColors.length],
            data: visiblePoints(s.data, x.min).map((point) => ({
                name: String(point[0]),   // stały identyfikator punktu
                value: point,
            })),
        })),
    };

    const updateRef = useRef(update);

    useEffect(() => {
        updateRef.current = update;
        // replaceMerge usuwa linie, których już nie ma w props.series
        chartRef.current?.setOption(update, {replaceMerge: ["series"]});
    });

    const staticOption = useMemo(() => ({
        legend: {top: 0, right: 0, type: "scroll", icon: "roundRect", itemWidth: 10, itemHeight: 3, textStyle: {color: theme.textColor}},
        tooltip: {
            trigger: "axis",
            backgroundColor: theme.tooltipBackground,
            borderColor: theme.tooltipBorder,
            textStyle: {color: theme.tooltipText, fontFamily: theme.fontFamily, fontSize: 12},
            valueFormatter: (v: number) => `${props.formatValue(Number(v))} ${props.unit}`,
        },
        axisPointer: {label: {formatter: ({value}: {value: number}) => formatTime(value)}},
        textStyle: {fontFamily: theme.fontFamily},
        grid: {top: 32, right: 32, bottom: 24, left: 80},
        animationDurationUpdate: UPDATE_MS,
        animationEasingUpdate: "linear",
        xAxis: {
            type: "time",
            splitLine: {show: false},
            axisLine: {onZero: false, lineStyle: {color: theme.axisLineColor}},
            axisTick: {show: false},
            axisLabel: {color: theme.textColor, hideOverlap: true, showMinLabel: false, showMaxLabel: false, formatter: formatTime},
        },
        yAxis: {
            type: "value",
            scale: true,
            name: `[${props.unit}]`,
            nameLocation: "middle",
            nameGap: 64,
            nameTextStyle: {color: theme.textColor},
            axisLine: {show: false},
            axisTick: {show: false},
            // przy stabilnym sygnale oś obejmuje ułamek procenta wartości, więc 3 cyfry by się powtarzały
            axisLabel: {color: theme.textColor, formatter: (value: number) => formatAxisNumber(value, 6)},
            splitLine: {lineStyle: {color: theme.gridColor, type: "dashed"}},
        },
        series: [],
        backgroundColor: "transparent",
    }), [themeVersion]);

    return (
        <EChartsReact
            option={staticOption}
            style={{width: "100%", height: "100%"}}
            onChartReady={(instance) => {
                chartRef.current = instance;
                instance.setOption(updateRef.current, {replaceMerge: ["series"]});
            }}
        />
    );
});

export default LiveMultiChart;
