import {observer} from "mobx-react-lite";
import {useEffect, useMemo, useRef} from "react";
import EChartsReact, {type EChartsInstance} from "echarts-for-react";
import {getChartTheme} from "@/lib/chart-theme.ts";
import {useThemeVersion} from "@/hooks/use-theme-version.ts";

const DEFAULT_WINDOW_SIZE = 60;
const UPDATE_MS = 1000;   // tyle co POLL_INTERVAL_MS_MEASUREMENT

export interface LineSeries {
    name: string;      // musi być unikalna
    data: number[];
    color?: string;
}

interface MultiLineChartProps {
    unit: string;
    series: LineSeries[];
    windowSize?: number;
    xMin?: number;
    xMax?: number;
    yMin?: number;
    yMax?: number;
}

const finite = (n?: number): number | undefined => Number.isFinite(n) ? n : undefined;

const validRange = (min?: number, max?: number): [number?, number?] =>
    min !== undefined && max !== undefined && min >= max ? [undefined, undefined] : [min, max];

const getXRange = (last: number, windowSize: number, userMin?: number, userMax?: number) => {
    const [from, to] = validRange(userMin, userMax);
    const max = to ?? Math.max(last, (from ?? 0) + windowSize);
    const min = from ?? max - windowSize;
    return {min, max};
};

const MultiLineChart = observer((props: MultiLineChartProps) => {
    const chartRef = useRef<EChartsInstance | null>(null);
    const themeVersion = useThemeVersion();
    const theme = getChartTheme();

    const windowSize = Math.max(finite(props.windowSize) ?? DEFAULT_WINDOW_SIZE, 2);
    const last = Math.max(0, ...props.series.map(s => s.data.length - 1));
    const x = getXRange(last, windowSize, finite(props.xMin), finite(props.xMax));
    const [yMin, yMax] = validRange(finite(props.yMin), finite(props.yMax));

    // po jednym punkcie zapasu za każdą krawędzią
    const from = Math.max(Math.floor(x.min) - 1, 0);
    const to = Math.max(Math.ceil(x.max) + 2, 0);

    // liczone w trakcie renderu, żeby observer śledził zmiany we wszystkich tablicach
    const update = {
        xAxis: {min: x.min, max: x.max},
        // null przywraca automatyczny zakres (undefined zostawiłby poprzednią wartość)
        yAxis: {min: yMin ?? null, max: yMax ?? null},
        series: props.series.map((s, index) => ({
            id: s.name,
            name: s.name,
            type: "line",
            smooth: true,
            symbol: "none",
            lineStyle: {width: 2},
            color: s.color ?? theme.seriesColors[index % theme.seriesColors.length],
            data: s.data.slice(from, to).map((v, i) => ({
                name: String(from + i),   // stały identyfikator punktu
                value: [from + i, v],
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
        legend: {top: 0, type: "scroll", icon: "roundRect", itemWidth: 10, itemHeight: 3, textStyle: {color: theme.textColor}},
        tooltip: {
            trigger: "axis",
            backgroundColor: theme.tooltipBackground,
            borderColor: theme.tooltipBorder,
            textStyle: {color: theme.tooltipText, fontFamily: theme.fontFamily, fontSize: 12},
            valueFormatter: (v: number) => `${Number(v).toFixed(2)} ${props.unit}`,
        },
        textStyle: {fontFamily: theme.fontFamily},
        grid: {top: 44, right: 16, bottom: 24, left: 48},
        animationDurationUpdate: UPDATE_MS,
        animationEasingUpdate: "linear",
        xAxis: {
            type: "value",
            min: 0,
            max: windowSize,
            splitLine: {show: false},
            axisLine: {lineStyle: {color: theme.axisLineColor}},
            axisTick: {show: false},
            axisLabel: {color: theme.textColor, showMinLabel: false, showMaxLabel: false},
        },
        yAxis: {
            type: "value",
            scale: true,
            name: props.unit,
            nameTextStyle: {color: theme.textColor, align: "right"},
            axisLabel: {color: theme.textColor},
            splitLine: {lineStyle: {color: theme.gridColor, type: "dashed"}},
        },
        series: [],
        backgroundColor: "transparent",
    }), [themeVersion]);

    return (
        <EChartsReact
            option={staticOption}
            style={{width: "100%", height: "300px"}}
            onChartReady={(instance) => {
                chartRef.current = instance;
                instance.setOption(updateRef.current, {replaceMerge: ["series"]});
            }}
        />
    );
});

export default MultiLineChart;