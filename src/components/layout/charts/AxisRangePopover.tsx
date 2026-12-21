import {observer} from "mobx-react-lite";
import {MoveVertical} from "lucide-react";
import {Popover, PopoverContent, PopoverTrigger} from "@/components/ui/popover.tsx";
import {Button} from "@/components/ui/button.tsx";
import {RangeFilterField} from "@/components/layout/data-table/RangeFiltersPopover.tsx";
import {cn} from "cn";
import {en} from "@/text/en.ts";
import type {RangeValue} from "@/models/filter/filter-value.ts";

interface AxisRangePopoverProps {
    unit: string;
    value?: RangeValue;
    onChange: (value: RangeValue | undefined) => void;
}

// Zakres osi Y osobno dla każdego wykresu: temperatura i napięcie mają różne rzędy wielkości
const AxisRangePopover = observer((props: AxisRangePopoverProps) => {
    const {unit, value, onChange} = props;

    return (
        <Popover>
            <PopoverTrigger asChild>
                <Button variant="outline" className={cn(value && "border-primary/40 bg-primary/5")}>
                    <MoveVertical />
                    {en.dashboardPage.yRange.button}
                </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-64 space-y-4">
                <RangeFilterField
                    label={`${en.dashboardPage.yRange.label} [${unit}]`}
                    value={value}
                    onChange={onChange}
                />
                <Button variant="outline" className="w-full" disabled={!value} onClick={() => onChange(undefined)}>
                    {en.dashboardPage.yRange.auto}
                </Button>
            </PopoverContent>
        </Popover>
    );
});

export default AxisRangePopover;
