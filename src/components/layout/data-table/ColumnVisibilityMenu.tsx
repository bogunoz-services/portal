import {observer} from "mobx-react-lite";
import {Columns2} from "lucide-react";
import type {ColumnVisibilityState} from "@tanstack/react-table";
import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger
} from "@/components/ui/dropdown-menu.tsx";
import {Button} from "@/components/ui/button.tsx";
import {cn} from "cn";
import {en} from "@/text/en.ts";

interface ColumnVisibilityMenuProps {
    table: any;
    // stan z kontenera: obiekt tabeli się nie zmienia, więc bez tego licznik by się nie odświeżał
    columnVisibility: ColumnVisibilityState;
    // nazwy kolumn dla użytkownika zamiast ich id
    labels: Record<string, string>;
}

const ColumnVisibilityMenu = observer((props: ColumnVisibilityMenuProps) => {
    const {table, columnVisibility, labels} = props;

    const columns = table
        .getAllColumns()
        .filter(
            (column: any) =>
                typeof column.accessorFn !== "undefined" &&
                column.getCanHide()
        );
    const isVisible = (id: string) => columnVisibility[id] !== false;
    const hiddenCount = columns.filter((column: any) => !isVisible(column.id)).length;
    const hiddenText = `${hiddenCount} ${en.dataTablePage.columnsMenu.hidden}`;

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    variant="outline"
                    size="lg"
                    className={cn(hiddenCount > 0 && "border-primary/40 bg-primary/5")}
                    title={hiddenCount > 0 ? hiddenText : undefined}
                >
                    <Columns2 />
                    <span>{en.dataTablePage.filtering.columnFiltering}</span>
                    {hiddenCount > 0 && (
                        <>
                            <span aria-hidden className="ml-1 rounded-full bg-primary px-1.5 text-xs text-primary-foreground tabular-nums">
                                −{hiddenCount}
                            </span>
                            <span className="sr-only">{hiddenText}</span>
                        </>
                    )}
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-72">
                <DropdownMenuLabel>
                    {columns.length - hiddenCount} {en.dataTablePage.footer.pageOf} {columns.length} {en.dataTablePage.columnsMenu.shown}
                </DropdownMenuLabel>
                {columns.map((column: any) => (
                    <DropdownMenuCheckboxItem
                        key={column.id}
                        checked={isVisible(column.id)}
                        onCheckedChange={(value) => column.toggleVisibility(!!value)}
                        // menu zostaje otwarte, żeby dało się przełączyć kilka kolumn naraz
                        onSelect={(e) => e.preventDefault()}
                    >
                        {labels[column.id] ?? column.id}
                    </DropdownMenuCheckboxItem>
                ))}
                <DropdownMenuSeparator />
                <DropdownMenuItem
                    disabled={hiddenCount === 0}
                    onSelect={(e) => {
                        e.preventDefault();
                        table.setColumnVisibility({});
                    }}
                >
                    {en.dataTablePage.columnsMenu.showAll}
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
});

export default ColumnVisibilityMenu;
