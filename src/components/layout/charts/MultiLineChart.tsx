import {observer} from "mobx-react-lite";
import {useMemo} from "react";
import EChartsReact from "echarts-for-react";
import {getChartTheme} from "@/lib/chart-theme.ts";
import {useThemeVersion} from "@/hooks/use-theme-version";
import {formatAxisNumber, formatSignificant, formatTableNumber, formatWithPrefix} from "@/lib/number-format.ts";

export type ChartPoint = [number, number];

export interface ChartSeries {
    name: string;
    data: ChartPoint[];
    color?: string;
    // same punkty bez linii: pomiar, na którego tle widać gładką krzywą modelu
    pointsOnly?: boolean;
}

interface MultiLineChartProps {
    series: ChartSeries[];
    yLabel: string;
    unit: string;
    xLabel: string;
    xUnit: string;
    // różnica pomiaru i modelu, rysowana na osobnym pasku pod wykresem (wspólna oś x)
    difference: ChartSeries;
    differenceUnit: string;
}

const HEIGHT = 340;
const DIFFERENCE_HEIGHT = 48;

// Margines osi y jako ułamek rozpiętości danych, żeby skrajne punkty nie leżały na krawędzi
const Y_PADDING = 0.05;

const isPowerOfTen = (value: number) => Math.abs(Math.log10(value) - Math.round(Math.log10(value))) < 1e-9;

// Zakres paska różnic symetryczny względem zera, zaokrąglony w górę do dwóch cyfr znaczących
const getDifferenceLimit = (data: ChartPoint[]): number => {
    const max = Math.max(0, ...data.map(([, y]) => Math.abs(y)));
    if (max === 0) return 1;
    const step = 10 ** (Math.floor(Math.log10(max)) - 1);
    return Math.ceil(max / step) * step;
};

interface TooltipItem {
    seriesName: string;
    marker: string;
    value: ChartPoint;
    axisIndex: number;
}

const formatTooltip = (items: TooltipItem[], xUnit: string, formatValue: (item: TooltipItem) => string): string => {
    if (!items.length) return "";

    const rows = [...items]
        .sort((a, b) => a.axisIndex - b.axisIndex)
        .map((item) => `
            <div style="display:flex;justify-content:space-between;gap:24px">
                <span>${item.marker}${item.seriesName}</span>
                <span style="font-weight:500;font-variant-numeric:tabular-nums">${formatValue(item)}</span>
            </div>`)
        .join("");

    return `<div style="margin-bottom:4px">${formatWithPrefix(items[0].value[0])}${xUnit}</div>${rows}`;
};

const MultiLineChart = observer((props: MultiLineChartProps) => {
    const {series, yLabel, unit, xLabel, xUnit, difference, differenceUnit} = props;
    const themeVersion = useThemeVersion();

    const option = useMemo(() => {
        const theme = getChartTheme();
        const textStyle = { color: theme.textColor, fontFamily: theme.fontFamily };
        const gridLine = { lineStyle: { color: theme.gridColor, type: "dashed", width: 1, opacity: 0.5 } };
        const differenceLimit = getDifferenceLimit(difference.data);

        // przy wąskim zakresie danych potęg 10 byłoby za mało, żeby odczytać oś
        const xValues = series.flatMap((s) => s.data.map(([x]) => x)).filter((x) => x > 0);
        const decades = xValues.length ? Math.log10(Math.max(...xValues) / Math.min(...xValues)) : 0;
        const formatFrequency = (value: number) =>
            decades < 2 || isPowerOfTen(value) ? formatWithPrefix(value) : "";

        const xAxis = {
            type: "log",
            logBase: 10,
            min: (extent: { min: number }) => extent.min,
            max: (extent: { max: number }) => extent.max,
            axisLine: { onZero: false, lineStyle: { color: theme.axisLineColor } },
            axisTick: { show: false },
            splitLine: { show: true, ...gridLine },
        };

        const yAxis = {
            type: "value",
            nameLocation: "middle",
            nameGap: 48,
            nameTextStyle: textStyle,
            axisLine: { show: false },
            axisTick: { show: false },
            splitLine: gridLine,
        };

        return {
            textStyle: { fontFamily: theme.fontFamily },
            legend: {
                top: 0,
                right: 0,
                itemWidth: 14,
                itemHeight: 8,
                textStyle,
            },
            // jeden kursor na obu wykresach
            axisPointer: {
                link: [{ xAxisIndex: "all" }],
                label: { formatter: ({ value }: { value: number }) => `${formatWithPrefix(value)}${xUnit}` },
            },
            tooltip: {
                trigger: "axis",
                backgroundColor: theme.tooltipBackground,
                borderColor: theme.tooltipBorder,
                textStyle: { color: theme.tooltipText, fontFamily: theme.fontFamily, fontSize: 12 },
                // własny dymek, bo domyślny powtarza częstotliwość dla każdego z dwóch wykresów
                formatter: (items: TooltipItem[]) => formatTooltip(items, xUnit, (item) =>
                    item.seriesName === difference.name
                        ? `${formatTableNumber(item.value[1], 2)} ${differenceUnit}`
                        : `${formatSignificant(item.value[1])} ${unit}`
                ),
            },
            grid: [
                { top: 36, right: 12, bottom: DIFFERENCE_HEIGHT + 66, left: 64 },
                { height: DIFFERENCE_HEIGHT, right: 12, bottom: 46, left: 64 },
            ],
            xAxis: [
                { ...xAxis, gridIndex: 0, axisLabel: { show: false } },
                {
                    ...xAxis,
                    gridIndex: 1,
                    name: `${xLabel} [${xUnit}]`,
                    nameLocation: "middle",
                    nameGap: 28,
                    nameTextStyle: textStyle,
                    axisLabel: { ...textStyle, formatter: formatFrequency },
                },
            ],
            yAxis: [
                {
                    ...yAxis,
                    gridIndex: 0,
                    name: `${yLabel} [${unit}]`,
                    min: (extent: { min: number; max: number }) => extent.min - (extent.max - extent.min) * Y_PADDING,
                    max: (extent: { min: number; max: number }) => extent.max + (extent.max - extent.min) * Y_PADDING,
                    // krańce wynikają z danych (np. 0.138), więc opisujemy tylko okrągłe wartości
                    axisLabel: { ...textStyle, formatter: (value: number) => formatAxisNumber(value), showMinLabel: false, showMaxLabel: false },
                },
                {
                    ...yAxis,
                    gridIndex: 1,
                    name: `Δ [${differenceUnit}]`,
                    min: -differenceLimit,
                    max: differenceLimit,
                    interval: differenceLimit,
                    axisLabel: { ...textStyle, formatter: (value: number) => formatAxisNumber(value) },
                },
            ],
            series: [
                ...series.map((s, i) => ({
                    name: s.name,
                    type: s.pointsOnly ? "scatter" : "line",
                    xAxisIndex: 0,
                    yAxisIndex: 0,
                    data: s.data,
                    color: s.color ?? theme.seriesColors[i % theme.seriesColors.length],
                    symbol: "circle",
                    symbolSize: 6,
                    showSymbol: false,
                    lineStyle: { width: 2 },
                    // krzywa modelu nad punktami pomiaru
                    z: s.pointsOnly ? 2 : 3,
                })),
                {
                    name: difference.name,
                    // punkty, nie słupki: słupki poszerzają oś x i przestają leżeć pod punktami pomiaru
                    type: "scatter",
                    xAxisIndex: 1,
                    yAxisIndex: 1,
                    data: difference.data,
                    color: difference.color ?? theme.seriesColors[4],
                    symbol: "circle",
                    symbolSize: 4,
                },
            ],
            backgroundColor: "transparent",
        };
    }, [series, yLabel, unit, xLabel, xUnit, difference, differenceUnit, themeVersion]);

    return (
        <EChartsReact
            option={option}
            notMerge
            style={{ width: "100%", height: `${HEIGHT}px` }}
        />
    );
});

export default MultiLineChart;
