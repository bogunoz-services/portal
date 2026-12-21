import type {ReactNode} from "react";
import {ArrowDown, ArrowUp, ArrowUpDown} from "lucide-react";
import {TableHead} from "@/components/ui/table.tsx";
import {cn} from "cn";

interface SortableHeadProps {
    colSpan: number;
    canSort: boolean;
    sorted: false | "asc" | "desc";
    onSort?: (event: unknown) => void;
    children: ReactNode;
}

const ariaSort = {asc: "ascending", desc: "descending"} as const;

// Nagłówek kolumny: kliknięcie sortuje całą listę po stronie serwera, nie tylko widoczną stronę
const SortableHead = (props: SortableHeadProps) => {
    const {colSpan, canSort, sorted, onSort, children} = props;

    if (!canSort) {
        return <TableHead colSpan={colSpan}>{children}</TableHead>;
    }

    const Icon = sorted === "asc" ? ArrowUp : sorted === "desc" ? ArrowDown : ArrowUpDown;

    return (
        <TableHead colSpan={colSpan} aria-sort={sorted ? ariaSort[sorted] : "none"}>
            <button
                type="button"
                onClick={onSort}
                className={cn(
                    "group flex items-center gap-1 rounded-sm outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
                    // w kolumnach liczbowych strzałka z lewej, żeby nagłówek kończył się równo z liczbami
                    "has-[[data-numeric]]:ml-auto has-[[data-numeric]]:flex-row-reverse",
                    sorted && "text-foreground",
                )}
            >
                {children}
                <Icon
                    className={cn(
                        "size-3.5 shrink-0",
                        !sorted && "opacity-0 group-hover:opacity-60 group-focus-visible:opacity-60",
                    )}
                />
            </button>
        </TableHead>
    );
};

export default SortableHead;
