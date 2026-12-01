import {observer} from "mobx-react-lite";
import {useEffect, useMemo, useRef, useState} from "react";
import EChartsReact, {type EChartsInstance} from "echarts-for-react";
import {getChartTheme} from "@/lib/chart-theme.ts";

const DEFAULT_WINDOW_SIZE = 60;
const UPDATE_MS = 1000;   // tyle co POLL_INTERVAL_MS_MEASUREMENT

export interface LineSeries {
    name: string;      // musi być unikalna
    data: number[];
    color?: string;
}

interface MultiLineChartProps {
    title: string;
    unit: string;
    series: LineSeries[];
    defaultWindowSize?: number;
}

// puste pole = tryb automatyczny
const parse = (text: string): number | undefined => {
    if (text.trim() === "") return undefined;
    const n = Number(text);
    return Number.isFinite(n) ? n : undefined;
};

// odrzuca zakres, w którym min >= max (np. w trakcie wpisywania)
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
    const theme = getChartTheme();

    const [inputs, setInputs] = useState({
        windowSize: String(props.defaultWindowSize ?? DEFAULT_WINDOW_SIZE),
        xMin: "",
        xMax: "",
        yMin: "",
        yMax: "",
    });

    const windowSize = Math.max(parse(inputs.windowSize) ?? DEFAULT_WINDOW_SIZE, 2);
    const last = Math.max(0, ...props.series.map(s => s.data.length - 1));
    const x = getXRange(last, windowSize, parse(inputs.xMin), parse(inputs.xMax));
    const [yMin, yMax] = validRange(parse(inputs.yMin), parse(inputs.yMax));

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
        title: {
            text: props.title,
            textStyle: {color: theme.textColor, fontFamily: theme.fontFamily, fontWeight: 500},
        },
        legend: {top: 28, type: "scroll", textStyle: {color: theme.textColor}},
        tooltip: {trigger: "axis"},
        grid: {top: 72, right: 16, bottom: 24, left: 48},
        animationDurationUpdate: UPDATE_MS,
        animationEasingUpdate: "linear",
        xAxis: {
            type: "value",
            min: 0,
            max: windowSize,
            splitLine: {show: false},
            axisLine: {lineStyle: {color: theme.axisLineColor}},
            axisLabel: {color: theme.textColor, showMinLabel: false, showMaxLabel: false},
        },
        yAxis: {
            type: "value",
            scale: true,
            name: props.unit,
            nameTextStyle: {color: theme.textColor},
            axisLabel: {color: theme.textColor},
            splitLine: {lineStyle: {color: theme.gridColor, type: "dashed"}},
        },
        series: [],
        backgroundColor: "transparent",
    }), []);

    const field = (key: keyof typeof inputs, label: string, placeholder = "auto") => (
        <label className="flex items-center gap-1 text-sm">
            {label}
            <input
                type="number"
                className="w-20 rounded-md border bg-transparent px-2 py-1"
                value={inputs[key]}
                placeholder={placeholder}
                onChange={e => setInputs(prev => ({...prev, [key]: e.target.value}))}
            />
        </label>
    );

    return (
        <div>
            <div className="mb-2 flex flex-wrap gap-3">
                {field("windowSize", "Okno", String(DEFAULT_WINDOW_SIZE))}
                {field("xMin", "X min")}
                {field("xMax", "X max")}
                {field("yMin", "Y min")}
                {field("yMax", "Y max")}
                <button
                    type="button"
                    className="rounded-md border px-3 py-1 text-sm"
                    onClick={() => setInputs(prev => ({...prev, xMin: "", xMax: "", yMin: "", yMax: ""}))}
                >
                    Auto
                </button>
            </div>
            <EChartsReact
                option={staticOption}
                style={{width: "100%", height: "300px"}}
                onChartReady={(instance) => {
                    chartRef.current = instance;
                    instance.setOption(updateRef.current, {replaceMerge: ["series"]});
                }}
            />
        </div>
    );
});

export default MultiLineChart;