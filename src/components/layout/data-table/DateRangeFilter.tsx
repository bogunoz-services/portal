import {observer} from "mobx-react-lite";
import {useState} from "react";
import {endOfDay, format, startOfDay, subDays, subHours} from "date-fns";
import {CalendarIcon, X} from "lucide-react";
import type {DateRange} from "react-day-picker";
import {Popover, PopoverContent, PopoverTrigger} from "@/components/ui/popover.tsx";
import {Button} from "@/components/ui/button.tsx";
import {Calendar} from "@/components/ui/calendar.tsx";
import {Input} from "@/components/ui/input.tsx";
import {Label} from "@/components/ui/label.tsx";
import {Separator} from "@/components/ui/separator.tsx";
import {cn} from "cn";
import {en} from "@/text/en.ts";
import type {DateRangeValue} from "@/models/filter/filter-value.ts";
import {formatDateRange} from "@/lib/filter-format.ts";

interface DateRangeFilterProps {
    value?: DateRangeValue;
    onChange: (value: DateRangeValue | undefined) => void;
}

// Presety bez daty końcowej: nowe rekordy od razu wpadają do wyniku
const presets = [
    {label: en.filters.presets.lastHour, from: () => subHours(new Date(), 1)},
    {label: en.filters.presets.last24Hours, from: () => subHours(new Date(), 24)},
    {label: en.filters.presets.last7Days, from: () => startOfDay(subDays(new Date(), 6))},
    {label: en.filters.presets.last30Days, from: () => startOfDay(subDays(new Date(), 29))},
];

const DateRangeFilter = observer((props: DateRangeFilterProps) => {
    const {value, onChange} = props;

    const [open, setOpen] = useState(false);

    const from = value?.from ? new Date(value.from) : undefined;
    const to = value?.to ? new Date(value.to) : undefined;
    const isActive = Boolean(from || to);

    const emit = (next: DateRangeValue) => {
        onChange(next.from || next.to ? next : undefined);
    };

    // Kalendarz wybiera dni: od początku pierwszego do końca ostatniego
    const handleSelect = (range: DateRange | undefined) => {
        emit({
            from: range?.from ? startOfDay(range.from).toISOString() : undefined,
            to: range?.from ? endOfDay(range.to ?? range.from).toISOString() : undefined,
        });
    };

    // Godzina doprecyzowuje wybrany dzień
    const handleTime = (field: "from" | "to", time: string) => {
        const current = field === "from" ? from : to;
        if (!current || !time) return;

        const [hours, minutes] = time.split(":").map(Number);
        const next = new Date(current);
        next.setHours(hours ?? 0, minutes ?? 0, field === "to" ? 59 : 0, field === "to" ? 999 : 0);
        emit({...value, [field]: next.toISOString()});
    };

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button variant="outline" size="lg" className={cn(isActive && "border-primary/40 bg-primary/5")}>
                    <CalendarIcon />
                    <span className="max-w-72 truncate">
                        {isActive ? formatDateRange(value!) : en.filters.date}
                    </span>
                </Button>
            </PopoverTrigger>
            <PopoverContent align="start" className="w-auto p-0">
                <div className="flex">
                    <div className="flex w-36 flex-col gap-1 border-r p-2">
                        {presets.map((preset) => (
                            <Button
                                key={preset.label}
                                variant="ghost"
                                size="sm"
                                className="justify-start"
                                onClick={() => {
                                    emit({from: preset.from().toISOString()});
                                    setOpen(false);
                                }}
                            >
                                {preset.label}
                            </Button>
                        ))}
                        <Separator className="my-1" />
                        <Button
                            variant="ghost"
                            size="sm"
                            className="justify-start text-muted-foreground"
                            disabled={!isActive}
                            onClick={() => {
                                onChange(undefined);
                                setOpen(false);
                            }}
                        >
                            <X />
                            {en.filters.clear}
                        </Button>
                    </div>
                    <div className="flex flex-col">
                        <Calendar
                            mode="range"
                            selected={{from, to}}
                            onSelect={handleSelect}
                            defaultMonth={from}
                            captionLayout="dropdown"
                        />
                        <div className="grid grid-cols-2 gap-3 border-t p-3">
                            <TimeField label={en.filters.timeFrom} date={from} onChange={(time) => handleTime("from", time)} />
                            <TimeField label={en.filters.timeTo} date={to} onChange={(time) => handleTime("to", time)} />
                        </div>
                    </div>
                </div>
            </PopoverContent>
        </Popover>
    );
});

const TimeField = observer((props: {
    label: string;
    date?: Date;
    onChange: (time: string) => void;
}) => {
    const {label, date, onChange} = props;

    return (
        <div className="flex flex-col gap-1.5">
            <Label className="text-xs text-muted-foreground">{label}</Label>
            <Input
                type="time"
                value={date ? format(date, "HH:mm") : ""}
                disabled={!date}
                onChange={(e) => onChange(e.target.value)}
                className="appearance-none bg-background [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none"
            />
        </div>
    );
});

export default DateRangeFilter;
