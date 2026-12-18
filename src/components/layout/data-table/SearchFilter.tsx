import {observer} from "mobx-react-lite";
import {Search, X} from "lucide-react";
import {Input} from "@/components/ui/input.tsx";
import {Button} from "@/components/ui/button.tsx";
import {en} from "@/text/en.ts";

interface SearchFilterProps {
    value?: string;
    placeholder: string;
    onChange: (value: string | undefined) => void;
}

const SearchFilter = observer((props: SearchFilterProps) => {
    const {value, placeholder, onChange} = props;

    return (
        <div className="relative w-56">
            <Search className="pointer-events-none absolute top-1/2 left-2 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
                value={value ?? ""}
                placeholder={placeholder}
                aria-label={en.filters.search}
                onChange={(e) => onChange(e.target.value === "" ? undefined : e.target.value)}
                className="h-8 pr-7 pl-7"
            />
            {value && (
                <Button
                    variant="ghost"
                    size="icon-xs"
                    className="absolute top-1/2 right-1.5 -translate-y-1/2"
                    aria-label={en.filters.clear}
                    onClick={() => onChange(undefined)}
                >
                    <X />
                </Button>
            )}
        </div>
    );
});

export default SearchFilter;
