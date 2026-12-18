import {observer} from "mobx-react-lite";
import {Columns2} from "lucide-react";
import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuTrigger
} from "@/components/ui/dropdown-menu.tsx";
import {Button} from "@/components/ui/button.tsx";
import {en} from "@/text/en.ts";

interface ColumnVisibilityMenuProps {
    table: any;
    // nazwy kolumn dla użytkownika zamiast ich id
    labels: Record<string, string>;
}

const ColumnVisibilityMenu = observer((props: ColumnVisibilityMenuProps) => {
    const {table, labels} = props;

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="outline" size="lg">
                    <Columns2 />
                    <span>{en.dataTablePage.filtering.columnFiltering}</span>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
                {table
                    .getAllColumns()
                    .filter(
                        (column: any) =>
                            typeof column.accessorFn !== "undefined" &&
                            column.getCanHide()
                    )
                    .map((column: any) => (
                        <DropdownMenuCheckboxItem
                            key={column.id}
                            checked={column.getIsVisible()}
                            onCheckedChange={(value) => column.toggleVisibility(!!value)}
                        >
                            {labels[column.id] ?? column.id}
                        </DropdownMenuCheckboxItem>
                    ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
});

export default ColumnVisibilityMenu;
