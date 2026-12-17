function toRgb(color: string): string {
    const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
    ctx.fillStyle = "#000";      // reset, gdy kolor jest nieparsowalny
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
    return `rgba(${r}, ${g}, ${b}, ${a / 255})`;
}

function getRawCSSVariable(name: string): string {
    return getComputedStyle(document.documentElement)
        .getPropertyValue(name)
        .trim();
}

function getCSSVariable(name: string): string {
    const value = getRawCSSVariable(name);
    return value ? toRgb(value) : value;
}

export function getChartTheme() {
    return {
        textColor: getCSSVariable("--muted-foreground"),
        axisLineColor: getCSSVariable("--border"),
        gridColor: getCSSVariable("--border"),
        tooltipBackground: getCSSVariable("--popover"),
        tooltipBorder: getCSSVariable("--border"),
        tooltipText: getCSSVariable("--popover-foreground"),
        seriesColors: [
            getCSSVariable("--chart-1"),
            getCSSVariable("--chart-2"),
            getCSSVariable("--chart-3"),
            getCSSVariable("--chart-4"),
            getCSSVariable("--chart-5"),
        ],
        fontFamily: getRawCSSVariable("--font-sans"),
    };
}