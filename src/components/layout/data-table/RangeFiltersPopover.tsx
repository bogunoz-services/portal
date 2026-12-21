import {observer} from "mobx-react-lite";
import {useEffect, useState} from "react";
import {SlidersHorizontal, X} from "lucide-react";
import {Popover, PopoverContent, PopoverTrigger} from "@/components/ui/popover.tsx";
import {Button} from "@/components/ui/button.tsx";
import {Input} from "@/components/ui/input.tsx";
import {Label} from "@/components/ui/label.tsx";
import {cn} from "cn";
import {en} from "@/text/en.ts";
import type {RangeValue} from "@/models/filter/filter-value.ts";

export interface RangeFilterDefinition {
    id: string;
    label: string;
    value?: RangeValue;
}

interface RangeFiltersPopoverProps {
    filters: RangeFilterDefinition[];
    onChange: (id: string, value: RangeValue | undefined) => void;
}

// Wszystkie filtry liczbowe w jednym miejscu: pasek nad tabelą zostaje krótki
const RangeFiltersPopover = observer((props: RangeFiltersPopoverProps) => {
    const {filters, onChange} = props;

    const activeCount = filters.filter((f) => f.value).length;

    return (
        <Popover>
            <PopoverTrigger asChild>
                <Button variant="outline" size="lg" className={cn(activeCount > 0 && "border-primary/40 bg-primary/5")}>
                    <SlidersHorizontal />
                    <span>{en.filters.values}</span>
                    {activeCount > 0 && (
                        <span className="ml-1 rounded-full bg-primary px-1.5 text-xs text-primary-foreground">
                            {activeCount}
                        </span>
                    )}
                </Button>
            </PopoverTrigger>
            <PopoverContent align="start" className="w-80 space-y-4">
                <p className="text-xs text-muted-foreground">{en.filters.valuesDescription}</p>
                {filters.map((filter) => (
                    <RangeFilterField
                        key={filter.id}
                        label={filter.label}
                        value={filter.value}
                        onChange={(next) => onChange(filter.id, next)}
                    />
                ))}
                <Button
                    variant="outline"
                    className="w-full"
                    disabled={activeCount === 0}
                    onClick={() => filters.forEach((f) => f.value && onChange(f.id, undefined))}
                >
                    <X />
                    {en.filters.clear}
                </Button>
            </PopoverContent>
        </Popover>
    );
});

const parseNumber = (text: string): number | null | undefined => {
    if (text.trim() === "") return undefined;
    const number = Number(text.replace(",", "."));
    return Number.isFinite(number) ? number : null;
};

// Tekst trzymamy lokalnie, żeby dało się wpisać niepełną liczbę (np. "2e-"); do filtra trafia tylko poprawna
export const RangeFilterField = observer((props: {
    label: string;
    value?: RangeValue;
    onChange: (value: RangeValue | undefined) => void;
}) => {
    const {label, value, onChange} = props;

    const [minText, setMinText] = useState(value?.min?.toString() ?? "");
    const [maxText, setMaxText] = useState(value?.max?.toString() ?? "");

    // filtr usunięty z zewnątrz (chip, "Clear all") czyści pola
    useEffect(() => {
        if (!value) {
            setMinText("");
            setMaxText("");
        }
    }, [value]);

    const min = parseNumber(minText);
    const max = parseNumber(maxText);
    const invalid = min === null || max === null;
    const reversed = !invalid && min !== undefined && max !== undefined && min > max;

    const update = (nextMinText: string, nextMaxText: string) => {
        const nextMin = parseNumber(nextMinText);
        const nextMax = parseNumber(nextMaxText);
        if (nextMin === null || nextMax === null) return;
        if (nextMin !== undefined && nextMax !== undefined && nextMin > nextMax) return;
        onChange(nextMin === undefined && nextMax === undefined ? undefined : {min: nextMin, max: nextMax});
    };

    return (
        <div className="space-y-1.5">
            <Label className="text-xs font-medium">{label}</Label>
            <div className="flex gap-2">
                <Input
                    inputMode="decimal"
                    placeholder={en.filters.min}
                    value={minText}
                    aria-invalid={min === null || reversed}
                    onChange={(e) => {
                        setMinText(e.target.value);
                        update(e.target.value, maxText);
                    }}
                />
                <Input
                    inputMode="decimal"
                    placeholder={en.filters.max}
                    value={maxText}
                    aria-invalid={max === null || reversed}
                    onChange={(e) => {
                        setMaxText(e.target.value);
                        update(minText, e.target.value);
                    }}
                />
            </div>
            {(invalid || reversed) && (
                <span className="text-xs text-destructive">
                    {invalid ? en.filters.invalidNumber : en.filters.minGreaterThanMax}
                </span>
            )}
        </div>
    );
});

export default RangeFiltersPopover;
