import {observer} from "mobx-react-lite";
import {useEffect, useMemo, useRef} from "react";
import EChartsReact, {type EChartsInstance} from "echarts-for-react";
import {getChartTheme} from "@/lib/chart-theme.ts";

const WINDOW_SIZE = 60;   // liczba widocznych próbek (przy 1 s to ok. minuta)
const UPDATE_MS = 1000;   // tyle co POLL_INTERVAL_MS_MEASUREMENT

const buildUpdate = (data: number[]) => {
    const last = Math.max(data.length - 1, 0);
    const max = Math.max(last, WINDOW_SIZE);
    const min = max - WINDOW_SIZE;
    const from = Math.max(min - 1, 0);   // jeden punkt zapasu za lewą krawędzią

    return {
        xAxis: {min, max},
        series: [{
            data: data.slice(from).map((v, i) => ({
                name: String(from + i),   // stały identyfikator punktu
                value: [from + i, v],
            })),
        }],
    };
};

interface LiveChartProps {
    title: string;
    unit: string;
    data: number[];
    color?: string;
    minimal?: boolean;
    width?: number;
}

const LiveChart = observer((props: LiveChartProps) => {
    const chartRef = useRef<EChartsInstance | null>(null);

    const data: number[] = props.data;
    const theme = getChartTheme();

    const staticOption = useMemo(() => ({
        title: props.minimal ? undefined : {
            text: props.title,
            textStyle: {color: theme.textColor, fontFamily: theme.fontFamily, fontWeight: 500},
        },
        grid: props.minimal
            ? {top: 4, right: 4, bottom: 4, left: 4}
            : {top: 40, right: 16, bottom: 24, left: 48},
        animationDurationUpdate: UPDATE_MS,
        animationEasingUpdate: "linear",
        xAxis: {
            type: "value",
            min: 0,
            max: WINDOW_SIZE,
            show: !props.minimal,
            splitLine: {show: false},
            axisLine: {lineStyle: {color: theme.axisLineColor}},
            axisLabel: {color: theme.textColor, showMinLabel: false, showMaxLabel: false},
        },
        yAxis: {
            show: !props.minimal,
            type: "value",
            scale: true,   // nie wymusza zera na osi
            name: props.unit,
            nameTextStyle: {color: theme.textColor},
            axisLabel: {color: theme.textColor},
            splitLine: {lineStyle: {color: theme.gridColor, type: "dashed"}},
        },
        series: [{
            type: "line",
            data: [],
            color: props.color ?? theme.seriesColors[0],
            smooth: true,
            symbol: "none",
            lineStyle: {width: 2},
        }],
        backgroundColor: "transparent",
    }), []);

    useEffect(() => {
        chartRef.current?.setOption(buildUpdate(data));
    }, [data, data.length]);

    return (
        <EChartsReact
            option={staticOption}
            style={{width: "100%", height: "250px"}}
            onChartReady={(instance) => {
                chartRef.current = instance;
                instance.setOption(buildUpdate(props.data));
            }}
        />
    );
});

export default LiveChart;