import {observer} from "mobx-react-lite";
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow} from "@/components/ui/table.tsx";
import {dataTableColumns, dataTableSchema, dataTableFeatures} from "@/features/daqqs/data-table.schema.ts";
import {z} from "zod";
import {
    type ColumnFilter,
    type ColumnFiltersState,
    type ColumnVisibilityState,
    FlexRender, type OnChangeFn,
    type PaginationState,
    type Row,
    type SortingState, useTable
} from "@tanstack/react-table";
import {useId, useMemo} from "react";
import {type UniqueIdentifier} from "@dnd-kit/core";
import {Loader2} from "lucide-react";
import {en} from "@/text/en.ts";
import {SortableContext, verticalListSortingStrategy} from "@dnd-kit/sortable";
import DataTableFooter from "@/components/layout/data-table/DataTableFooter.tsx";
import {Card} from "@/components/ui/card.tsx";
import DateRangeFilter from "@/components/layout/data-table/DateRangeFilter.tsx";
import SelectFilter from "@/components/layout/data-table/SelectFilter.tsx";
import RangeFiltersPopover, {type RangeFilterDefinition} from "@/components/layout/data-table/RangeFiltersPopover.tsx";
import ActiveFilters, {type ActiveFilter} from "@/components/layout/data-table/ActiveFilters.tsx";
import ColumnVisibilityMenu from "@/components/layout/data-table/ColumnVisibilityMenu.tsx";
import type {DateRangeValue, FilterOption, RangeValue} from "@/models/filter/filter-value.ts";
import {formatDateRange, formatRange} from "@/lib/filter-format.ts";

export type {RangeValue, DateRangeValue} from "@/models/filter/filter-value.ts";

interface DataTablePageProps {
    initialData: z.infer<typeof dataTableSchema>[]
    columns: any;

    pageCount: number;
    pagination: PaginationState;
    onPaginationChange: OnChangeFn<PaginationState>;

    columnVisibility: ColumnVisibilityState;
    onColumnVisibilityChange: OnChangeFn<ColumnVisibilityState>;

    columnFilters: ColumnFiltersState;
    onColumnFilterChange: OnChangeFn<ColumnFiltersState>;

    sorting: SortingState;
    onSortingChange: OnChangeFn<SortingState>;

    getFilterValue: <T>(filters: ColumnFiltersState, id: string) => (T | undefined);
    setFilterValue: (filters: ColumnFiltersState, id: string, value: unknown) => ColumnFilter[]

    isLoading?: boolean;

    deviceOptions: FilterOption[];
}

const DataTablePage = observer((props: DataTablePageProps) => {
    const {
        initialData,
        columns,
        pageCount,
        pagination,
        onPaginationChange,
        columnVisibility,
        onColumnVisibilityChange,
        sorting,
        onSortingChange,
        columnFilters,
        onColumnFilterChange,
        getFilterValue,
        setFilterValue,
        isLoading,
        deviceOptions,
    } = props;

    const sortableId = useId();

    const dataIds = useMemo<UniqueIdentifier[]>(
        () => initialData?.map(({ hash }) => hash) || [],
        [initialData]
    );

    const table = useTable({
        features: dataTableFeatures,
        data: initialData,
        columns,
        manualPagination: true,
        manualFiltering: true,
        pageCount,
        state: {
            sorting,
            columnVisibility,
            columnFilters,
            pagination,
        },
        getRowId: (row) => row.hash,
        onSortingChange: onSortingChange,
        onColumnFiltersChange: onColumnFilterChange,
        onColumnVisibilityChange: onColumnVisibilityChange,
        onPaginationChange,
    });


    return (
        <div className="flex flex-col gap-4 pt-6">
            <Card className="gap-0 py-0">
                <TableFilteringHeader
                    table={table}
                    columnFilters={columnFilters}
                    onColumnFiltersChange={onColumnFilterChange}
                    getFilterValue={getFilterValue}
                    setFilterValue={setFilterValue}
                    deviceOptions={deviceOptions}
                />
                <Table className="table-fixed w-full min-w-[750px] text-[0.8rem]">
                    <TableHeader className="sticky top-0 z-10 bg-muted/50 [&_th]:h-10 [&_th]:text-xs [&_th]:font-medium [&_th]:text-muted-foreground">
                        {table.getHeaderGroups().map((headerGroup) => (
                            <TableRow key={headerGroup.id}>
                                {headerGroup.headers.map((header) => {
                                    return (
                                        <TableHead key={header.id} colSpan={header.colSpan}>
                                            {header.isPlaceholder ? null : (
                                                <FlexRender header={header} />
                                            )}
                                        </TableHead>
                                    )
                                })}
                            </TableRow>
                        ))}
                    </TableHeader>
                    <TableBody className="**:data-[slot=table-cell]:first:w-8">
                        {isLoading ? (
                            <TableRow>
                                <TableCell colSpan={columns.length} className="h-24 text-center">
                                    <div className="flex items-center justify-center gap-2 text-muted-foreground">
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : table.getRowModel().rows?.length ? (
                            <SortableContext
                                key={JSON.stringify(columnVisibility)}
                                items={dataIds}
                                strategy={verticalListSortingStrategy}
                            >
                                {table.getRowModel().rows.map((row) => (
                                    <DataTableRow key={row.id} row={row} />
                                ))}
                            </SortableContext>
                        ) : (
                            <TableRow>
                                <TableCell colSpan={columns.length} className="h-32 text-center text-muted-foreground">
                                    {columnFilters.length > 0 ? en.dataTablePage.emptyFiltered : en.dataTablePage.empty}
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
                <DataTableFooter table={table}/>
            </Card>
        </div>
    );
});




const DataTableRow = observer((
    props: {
        row:  Row<typeof dataTableFeatures, z.infer<typeof dataTableSchema>>
    }
) => {
    const {row} = props;

    return (
        <TableRow className="hover:bg-muted/40">
            {row.getVisibleCells().map((cell) => (
                <TableCell key={cell.id} className="py-2.5">
                    <FlexRender cell={cell} />
                </TableCell>
            ))}
        </TableRow>
    );

});

const TableFilteringHeader = observer((
    props: {
        table: any;
        columnFilters: ColumnFiltersState;
        onColumnFiltersChange: (filters: ColumnFiltersState) => void;
        getFilterValue: <T>(filters: ColumnFiltersState, id: string) => (T | undefined);
        setFilterValue: (filters: ColumnFiltersState, id: string, value: unknown) => ColumnFilter[]
        deviceOptions: FilterOption[];
    }
) => {
    const {table, columnFilters, onColumnFiltersChange, getFilterValue, setFilterValue, deviceOptions} = props;

    // Filtry działają od razu (kontener odczekuje 300 ms przed zapytaniem), bez przycisku "Apply"
    const set = (id: string, value: unknown) => onColumnFiltersChange(setFilterValue(columnFilters, id, value));

    const rangeFilters: RangeFilterDefinition[] = [
        {id: dataTableColumns.t1, label: en.dataTablePage.table.thermocouple_1Column},
        {id: dataTableColumns.t2, label: en.dataTablePage.table.thermocouple_2Column},
        {id: dataTableColumns.voltage, label: en.dataTablePage.table.voltageColumn},
    ].map((f) => ({...f, value: getFilterValue<RangeValue>(columnFilters, f.id)}));

    const activeFilters: ActiveFilter[] = columnFilters.map((filter) => ({
        id: filter.id,
        label: columnLabels[filter.id] ?? filter.id,
        value: filter.id === dataTableColumns.time
            ? formatDateRange(filter.value as DateRangeValue)
            : filter.id === dataTableColumns.device
                ? String(filter.value)
                : formatRange(filter.value as RangeValue),
    }));

    return (
        <>
            <div className="flex flex-wrap items-center gap-2 border-b px-4 py-3">
                <DateRangeFilter
                    value={getFilterValue<DateRangeValue>(columnFilters, dataTableColumns.time)}
                    onChange={(value) => set(dataTableColumns.time, value)}
                />
                <SelectFilter
                    value={getFilterValue<string>(columnFilters, dataTableColumns.device)}
                    options={deviceOptions}
                    allLabel={en.dataTablePage.filtering.allDevices}
                    onChange={(value) => set(dataTableColumns.device, value)}
                />
                <RangeFiltersPopover
                    filters={rangeFilters}
                    onChange={set}
                />
                <div className="ml-auto">
                    <ColumnVisibilityMenu table={table} labels={columnLabels} />
                </div>
            </div>
            <ActiveFilters
                filters={activeFilters}
                onRemove={(id) => set(id, undefined)}
                onClearAll={() => onColumnFiltersChange([])}
            />
        </>
    );
});

const columnLabels: Record<string, string> = {
    [dataTableColumns.time]: en.dataTablePage.table.timeColumn,
    [dataTableColumns.device]: en.dataTablePage.table.deviceColumn,
    [dataTableColumns.t1]: en.dataTablePage.table.thermocouple_1Column,
    [dataTableColumns.t2]: en.dataTablePage.table.thermocouple_2Column,
    [dataTableColumns.voltage]: en.dataTablePage.table.voltageColumn,
};

export default DataTablePage;