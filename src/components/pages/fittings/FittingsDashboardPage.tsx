import {observer} from "mobx-react-lite";
import {z} from "zod";
import {fittingsFilters, fittingsTableFeatures, fittingsTableSchema} from "@/features/fittings/fittings-table-schema.ts";
import {
    type ColumnFilter,
    type ColumnFiltersState,
    FlexRender,
    type OnChangeFn,
    type PaginationState,
    type Row, type RowSelectionState,
    type SortingState,
    useTable
} from "@tanstack/react-table";
import DataTableFooter from "@/components/layout/data-table/DataTableFooter.tsx";
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow} from "@/components/ui/table.tsx";
import {Loader2} from "lucide-react";
import {SortableContext, verticalListSortingStrategy} from "@dnd-kit/sortable";
import {useMemo} from "react";
import type {UniqueIdentifier} from "@dnd-kit/core";
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from "@/components/ui/card.tsx";
import {en} from "@/text/en.ts";
import MultiLineChart, {type ChartSeries} from "@/components/layout/charts/MultiLineChart.tsx";
import type {FittingDetails} from "@/models/fitting/fitting-details.ts";
import SearchFilter from "@/components/layout/data-table/SearchFilter.tsx";
import DateRangeFilter from "@/components/layout/data-table/DateRangeFilter.tsx";
import SelectFilter from "@/components/layout/data-table/SelectFilter.tsx";
import RangeFiltersPopover, {type RangeFilterDefinition} from "@/components/layout/data-table/RangeFiltersPopover.tsx";
import ActiveFilters, {type ActiveFilter} from "@/components/layout/data-table/ActiveFilters.tsx";
import type {DateRangeValue, FilterOption, RangeValue} from "@/models/filter/filter-value.ts";
import {formatDateRange, formatRange} from "@/lib/filter-format.ts";
import {format} from "date-fns";
import {pl} from "date-fns/locale";


interface FittingsTableProps {
    initialData: z.infer<typeof fittingsTableSchema>[]
    columns: any;

    pageCount: number;
    pagination: PaginationState;
    onPaginationChange: OnChangeFn<PaginationState>;

    sorting: SortingState;
    onSortingChange: OnChangeFn<SortingState>;

    rowSelection: RowSelectionState;
    onRowSelectionChange: OnChangeFn<RowSelectionState>;

    isLoading?: boolean;

    // filtrowanie po stronie ptr-platform-service
    columnFilters: ColumnFiltersState;
    onColumnFiltersChange: (filters: ColumnFiltersState) => void;
    getFilterValue: <T>(filters: ColumnFiltersState, id: string) => (T | undefined);
    setFilterValue: (filters: ColumnFiltersState, id: string, value: unknown) => ColumnFilter[];
    userOptions: FilterOption[];
}

interface FittingsDashboardPageProps extends FittingsTableProps {
    // wykresy pokazują rekord wybrany w tabeli
    selectedFitting: FittingDetails | null;
    amplitudeSeries: ChartSeries[];
    phaseSeries: ChartSeries[];
    isChartsLoading: boolean;
}

const FittingsDashboardPage = observer((props: FittingsDashboardPageProps) => {
    const {selectedFitting, amplitudeSeries, phaseSeries, isChartsLoading, ...tableProps} = props;

    const description = selectedFitting
        ? `${selectedFitting.sample_name} · ${format(selectedFitting.created_at, "dd MMM yyyy, HH:mm", { locale: pl })}`
        : undefined;

    return (
        <div className="flex flex-col gap-4 pt-6">
            <FittingsTable {...tableProps} />
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">

                <FittingsPtrChart
                    title={en.fittingsDashboardPage.charts.amplitudeChart}
                    description={description}
                    unit={en.fittingsDashboardPage.charts.amplitudeUnit}
                    xUnit={en.fittingsDashboardPage.charts.frequencyUnit}
                    series={amplitudeSeries}
                    isLoading={isChartsLoading}
                />
                <FittingsPtrChart
                    title={en.fittingsDashboardPage.charts.phaseChart}
                    description={description}
                    unit={en.fittingsDashboardPage.charts.phaseUnit}
                    xUnit={en.fittingsDashboardPage.charts.frequencyUnit}
                    series={phaseSeries}
                    isLoading={isChartsLoading}
                />
            </div>
        </div>

    );
});


const FittingsPtrChart = observer((props : {
    title: string
    description?: string
    unit: string;
    series: ChartSeries[];
    xUnit?: string;
    minimal?: boolean;
    height?: number;
    isLoading?: boolean;
}) => {
    const { title, description, unit, series, xUnit, minimal, height, isLoading } = props;

   return (
       <Card className="shadow-none">
           <CardHeader>
               <CardTitle className="text-xs font-medium tracking-wide text-muted-foreground">{title}</CardTitle>
               {description && (
                   <CardDescription className="text-xs">{description}</CardDescription>
               )}
           </CardHeader>
           <CardContent className="relative">
               {series.length ? (
                   <MultiLineChart
                       unit={unit}
                       series={series}
                       xUnit={xUnit}
                       xScale="log"
                       fitToData
                       minimal={minimal}
                       height={height}
                   />
               ) : (
                   <div
                       className="flex items-center justify-center text-xs text-muted-foreground"
                       style={{ height: `${height ?? 250}px` }}
                   >
                       {!isLoading && en.fittingsDashboardPage.charts.noSelection}
                   </div>
               )}
               {isLoading && (
                   <div className="absolute inset-0 flex items-center justify-center bg-background/60">
                       <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                   </div>
               )}
           </CardContent>
       </Card>
   )
});

const FittingsTable = observer((props: FittingsTableProps) => {

    const {initialData, columns, pageCount, pagination, onPaginationChange, onSortingChange, sorting, rowSelection, onRowSelectionChange, isLoading,
        columnFilters, onColumnFiltersChange, getFilterValue, setFilterValue, userOptions} = props;

    const dataIds = useMemo<UniqueIdentifier[]>(
        () => initialData?.map(({ hash }) => hash) || [],
        [initialData]
    );

    const table = useTable({
        features: fittingsTableFeatures,
        data: initialData,
        columns,
        manualPagination: true,
        pageCount,
        state: {
            sorting,
            pagination,
            rowSelection,
        },
        enableRowSelection: true,
        enableMultiRowSelection: false,
        getRowId: (row) => row.hash,
        onSortingChange: onSortingChange,
        onPaginationChange,
        onRowSelectionChange
    });

    return (
        <Card className="gap-0 py-0">
            <FittingsTableFilters
                columnFilters={columnFilters}
                onColumnFiltersChange={onColumnFiltersChange}
                getFilterValue={getFilterValue}
                setFilterValue={setFilterValue}
                userOptions={userOptions}
            />
            <div className="no-scrollbar w-full max-w-full overflow-x-auto [&_[data-slot=table-container]]:no-scrollbar">
                <Table className="w-full min-w-[1200px] text-[0.8rem]">
                    <TableHeader className="top-0 z-20 bg-muted/50 [&_th]:h-10 [&_th]:text-xs [&_th]:font-medium [&_th]:text-muted-foreground">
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
                                items={dataIds}
                                strategy={verticalListSortingStrategy}
                            >
                                {table.getRowModel().rows.map((row) => (
                                    <DataTableRow
                                        key={row.id}
                                        row={row}
                                        selected={row.getIsSelected()}
                                    />
                                ))}
                            </SortableContext>
                        ) : (
                            <TableRow>
                                <TableCell colSpan={columns.length} className="h-32 text-center text-muted-foreground">
                                    {columnFilters.length > 0 ? en.fittingsDashboardPage.emptyFiltered : en.fittingsDashboardPage.empty}
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>
            <DataTableFooter table={table} />
        </Card>
    )

})

const FittingsTableFilters = observer((props: {
    columnFilters: ColumnFiltersState;
    onColumnFiltersChange: (filters: ColumnFiltersState) => void;
    getFilterValue: <T>(filters: ColumnFiltersState, id: string) => (T | undefined);
    setFilterValue: (filters: ColumnFiltersState, id: string, value: unknown) => ColumnFilter[];
    userOptions: FilterOption[];
}) => {
    const {columnFilters, onColumnFiltersChange, getFilterValue, setFilterValue, userOptions} = props;

    const set = (id: string, value: unknown) => onColumnFiltersChange(setFilterValue(columnFilters, id, value));

    const rangeFilters: RangeFilterDefinition[] = [
        {id: fittingsFilters.k2, label: en.fittingsDashboardPage.table.k2},
        {id: fittingsFilters.r32, label: en.fittingsDashboardPage.table.r32},
        {id: fittingsFilters.r2Amp, label: en.fittingsDashboardPage.table.r2Amp},
        {id: fittingsFilters.r2Phase, label: en.fittingsDashboardPage.table.r2Phase},
        {id: fittingsFilters.resNorm, label: en.fittingsDashboardPage.table.resNorm},
    ].map((f) => ({...f, value: getFilterValue<RangeValue>(columnFilters, f.id)}));

    const describe = (id: string, value: unknown): string => {
        if (id === fittingsFilters.time) return formatDateRange(value as DateRangeValue);
        if (id === fittingsFilters.user) return userOptions.find((o) => o.value === value)?.label ?? String(value);
        if (id === fittingsFilters.sample) return `"${value}"`;
        return formatRange(value as RangeValue);
    };

    const activeFilters: ActiveFilter[] = columnFilters.map((filter) => ({
        id: filter.id,
        label: filterLabels[filter.id] ?? filter.id,
        value: describe(filter.id, filter.value),
    }));

    return (
        <>
            <div className="flex flex-wrap items-center gap-2 border-b px-4 py-3">
                <SearchFilter
                    value={getFilterValue<string>(columnFilters, fittingsFilters.sample)}
                    placeholder={en.dataTablePage.filtering.searchSample}
                    onChange={(value) => set(fittingsFilters.sample, value)}
                />
                <DateRangeFilter
                    value={getFilterValue<DateRangeValue>(columnFilters, fittingsFilters.time)}
                    onChange={(value) => set(fittingsFilters.time, value)}
                />
                <SelectFilter
                    value={getFilterValue<string>(columnFilters, fittingsFilters.user)}
                    options={userOptions}
                    allLabel={en.dataTablePage.filtering.allUsers}
                    onChange={(value) => set(fittingsFilters.user, value)}
                />
                <RangeFiltersPopover
                    filters={rangeFilters}
                    onChange={set}
                />
            </div>
            <ActiveFilters
                filters={activeFilters}
                onRemove={(id) => set(id, undefined)}
                onClearAll={() => onColumnFiltersChange([])}
            />
        </>
    );
});

const filterLabels: Record<string, string> = {
    [fittingsFilters.time]: en.fittingsDashboardPage.table.timeColumn,
    [fittingsFilters.sample]: en.fittingsDashboardPage.table.sampleColumn,
    [fittingsFilters.user]: en.fittingsDashboardPage.table.userColumn,
    [fittingsFilters.k2]: en.fittingsDashboardPage.table.k2,
    [fittingsFilters.r32]: en.fittingsDashboardPage.table.r32,
    [fittingsFilters.r2Amp]: en.fittingsDashboardPage.table.r2Amp,
    [fittingsFilters.r2Phase]: en.fittingsDashboardPage.table.r2Phase,
    [fittingsFilters.resNorm]: en.fittingsDashboardPage.table.resNorm,
};

const DataTableRow = observer((props: {
    row: Row<typeof fittingsTableFeatures, z.infer<typeof fittingsTableSchema>>;
    selected: boolean;
}) => {
    const {row, selected} = props;

    return (
        <TableRow
            data-state={selected ? "selected" : undefined}
            onClick={() => row.toggleSelected(true)}
            className="cursor-pointer hover:bg-muted/40 data-[state=selected]:bg-primary/10! data-[state=selected]:shadow-[inset_2px_0_0_var(--primary)]"
        >
            {row.getAllCells().map((cell) => (
                <TableCell key={cell.id} className="py-2.5">
                    <FlexRender cell={cell}/>
                </TableCell>
            ))}
        </TableRow>
    );
});

export default FittingsDashboardPage;