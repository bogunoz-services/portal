import {observer} from "mobx-react-lite";
import {X} from "lucide-react";
import {Button} from "@/components/ui/button.tsx";
import {en} from "@/text/en.ts";

export interface ActiveFilter {
    id: string;
    label: string;
    value: string;
}

interface ActiveFiltersProps {
    filters: ActiveFilter[];
    onRemove: (id: string) => void;
    onClearAll: () => void;
}

// Zastosowane filtry jako chipy: widać, co zawęża tabelę, i każdy da się zdjąć jednym kliknięciem
const ActiveFilters = observer((props: ActiveFiltersProps) => {
    const {filters, onRemove, onClearAll} = props;

    if (filters.length === 0) {
        return null;
    }

    return (
        <div className="flex flex-wrap items-center gap-1.5 border-b px-4 py-2">
            {filters.map((filter) => (
                <span
                    key={filter.id}
                    className="inline-flex h-6 items-center gap-1 rounded-md border bg-muted/40 pr-0.5 pl-2 text-xs"
                >
                    <span className="text-muted-foreground">{filter.label}:</span>
                    <span className="font-medium tabular-nums">{filter.value}</span>
                    <Button
                        variant="ghost"
                        size="icon-xs"
                        aria-label={`${en.filters.clear} ${filter.label}`}
                        onClick={() => onRemove(filter.id)}
                    >
                        <X />
                    </Button>
                </span>
            ))}
            <Button variant="ghost" size="sm" className="text-muted-foreground" onClick={onClearAll}>
                {en.filters.clearAll}
            </Button>
        </div>
    );
});

export default ActiveFilters;
