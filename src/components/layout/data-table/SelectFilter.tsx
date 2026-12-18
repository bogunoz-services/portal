import {observer} from "mobx-react-lite";
import {Select, SelectContent, SelectGroup, SelectItem, SelectSeparator, SelectTrigger, SelectValue} from "@/components/ui/select.tsx";
import {cn} from "cn";
import type {FilterOption} from "@/models/filter/filter-value.ts";

interface SelectFilterProps {
    value?: string;
    options: FilterOption[];
    allLabel: string;
    onChange: (value: string | undefined) => void;
}

// Radix Select nie dopuszcza pustej wartości, więc "wszystkie" ma własny klucz
const ALL = "__all__";

const SelectFilter = observer((props: SelectFilterProps) => {
    const {value, options, allLabel, onChange} = props;

    return (
        <Select
            value={value ?? ALL}
            onValueChange={(next) => onChange(next === ALL ? undefined : next)}
        >
            <SelectTrigger className={cn("min-w-40 data-[size=default]:h-8", value && "border-primary/40 bg-primary/5")}>
                <SelectValue />
            </SelectTrigger>
            <SelectContent align="start">
                <SelectGroup>
                    <SelectItem value={ALL}>{allLabel}</SelectItem>
                </SelectGroup>
                {options.length > 0 && <SelectSeparator />}
                <SelectGroup>
                    {options.map((option) => (
                        <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                    ))}
                </SelectGroup>
            </SelectContent>
        </Select>
    );
});

export default SelectFilter;
