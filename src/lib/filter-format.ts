import {format, isSameDay} from "date-fns";
import {enGB} from "date-fns/locale";
import {en} from "@/text/en.ts";
import type {DateRangeValue, RangeValue} from "@/models/filter/filter-value.ts";

const formatDate = (iso: string) => format(new Date(iso), "dd MMM yyyy, HH:mm", { locale: enGB });

// Liczby z tabel mają rząd od 1e-9 do 1e6, więc krótko: 3 cyfry znaczące
export const formatFilterNumber = (value: number) => Number(value.toPrecision(3)).toString();

const formatDay = (date: Date) => format(date, "dd MMM yyyy", { locale: enGB });
const formatTime = (date: Date) => format(date, "HH:mm", { locale: enGB });

// Krótko, żeby przycisk i chip mieściły się w pasku: całe dni bez godzin, jeden dzień bez powtórzonej daty
export const formatDateRange = (value: DateRangeValue): string => {
    if (value.from && value.to) {
        const from = new Date(value.from);
        const to = new Date(value.to);
        const wholeDays = formatTime(from) === "00:00" && formatTime(to) === "23:59";

        if (wholeDays) {
            return isSameDay(from, to) ? formatDay(from) : `${formatDay(from)} – ${formatDay(to)}`;
        }
        if (isSameDay(from, to)) {
            return `${formatDay(from)}, ${formatTime(from)} – ${formatTime(to)}`;
        }
        return `${formatDate(value.from)} – ${formatDate(value.to)}`;
    }
    if (value.from) {
        return `${en.filters.from} ${formatDate(value.from)}`;
    }
    if (value.to) {
        return `${en.filters.until} ${formatDate(value.to)}`;
    }
    return "";
};

export const formatRange = (value: RangeValue): string => {
    if (value.min !== undefined && value.max !== undefined) {
        return `${formatFilterNumber(value.min)} – ${formatFilterNumber(value.max)}`;
    }
    if (value.min !== undefined) {
        return `≥ ${formatFilterNumber(value.min)}`;
    }
    if (value.max !== undefined) {
        return `≤ ${formatFilterNumber(value.max)}`;
    }
    return "";
};
