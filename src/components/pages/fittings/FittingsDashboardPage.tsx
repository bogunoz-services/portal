import {observer} from "mobx-react-lite";
import {z} from "zod";
import {fittingsFilters, fittingsTableColumns, fittingsTableFeatures, fittingsTableSchema} from "@/features/fittings/fittings-table-schema.ts";
import {
    type ColumnFilter,
    type ColumnFiltersState,
    type ColumnVisibilityState,
    FlexRender,
    type OnChangeFn,
    type PaginationState,
    type Row, type RowSelectionState,
    type SortingState,
    useTable
} from "@tanstack/react-table";
import SortableHead from "@/components/layout/data-table/SortableHead.tsx";
import DataTableFooter from "@/components/layout/data-table/DataTableFooter.tsx";
import {Table, TableBody, TableCell, TableHeader, TableRow} from "@/components/ui/table.tsx";
import {Loader2} from "lucide-react";
import {SortableContext, verticalListSortingStrategy} from "@dnd-kit/sortable";
import {useMemo} from "react";
import type {UniqueIdentifier} from "@dnd-kit/core";
import {Card} from "@/components/ui/card.tsx";
import {en} from "@/text/en.ts";
import MultiLineChart, {type ChartSeries} from "@/components/layout/charts/MultiLineChart.tsx";
import type {FittingDetails} from "@/models/fitting/fitting-details.ts";
import SearchFilter from "@/components/layout/data-table/SearchFilter.tsx";
import DateRangeFilter from "@/components/layout/data-table/DateRangeFilter.tsx";
import SelectFilter from "@/components/layout/data-table/SelectFilter.tsx";
import ColumnVisibilityMenu from "@/components/layout/data-table/ColumnVisibilityMenu.tsx";
import RangeFiltersPopover, {type RangeFilterDefinition} from "@/components/layout/data-table/RangeFiltersPopover.tsx";
import ActiveFilters, {type ActiveFilter} from "@/components/layout/data-table/ActiveFilters.tsx";
import type {DateRangeValue, FilterOption, RangeValue} from "@/models/filter/filter-value.ts";
import {formatTableNumber} from "@/lib/number-format.ts";
import {formatDateRange, formatRange} from "@/lib/filter-format.ts";
import {format} from "date-fns";
import {enGB} from "date-fns/locale";


interface FittingsTableProps {
    initialData: z.infer<typeof fittingsTableSchema>[]
    columns: any;

    pageCount: number;
    total: number;
    pagination: PaginationState;
    onPaginationChange: OnChangeFn<PaginationState>;

    columnVisibility: ColumnVisibilityState;
    onColumnVisibilityChange: OnChangeFn<ColumnVisibilityState>;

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
    // podsumowanie i wykresy pokazują rekord wybrany w tabeli
    selectedFitting: FittingDetails | null;
    amplitudeSeries: ChartSeries[];
    amplitudeDifference: ChartSeries;
    phaseSeries: ChartSeries[];
    phaseDifference: ChartSeries;
    isChartsLoading: boolean;
}

const FittingsDashboardPage = observer((props: FittingsDashboardPageProps) => {
    const {selectedFitting, amplitudeSeries, amplitudeDifference, phaseSeries, phaseDifference, isChartsLoading, ...tableProps} = props;

    return (
        <div className="flex flex-col gap-4 pt-6">
            <Card className="gap-0 py-0">
                <FittingSummary fitting={selectedFitting} />
                <div className="relative grid grid-cols-1 divide-y xl:grid-cols-2 xl:divide-x xl:divide-y-0">
                    <FittingsPtrChart
                        title={en.fittingsDashboardPage.charts.amplitudeChart}
                        yLabel={en.fittingsDashboardPage.charts.amplitude}
                        unit={en.fittingsDashboardPage.charts.amplitudeUnit}
                        series={amplitudeSeries}
                        difference={amplitudeDifference}
                        differenceUnit={en.fittingsDashboardPage.charts.amplitudeDifferenceUnit}
                        isLoading={isChartsLoading}
                    />
                    <FittingsPtrChart
                        title={en.fittingsDashboardPage.charts.phaseChart}
                        yLabel={en.fittingsDashboardPage.charts.phase}
                        unit={en.fittingsDashboardPage.charts.phaseUnit}
                        series={phaseSeries}
                        difference={phaseDifference}
                        differenceUnit={en.fittingsDashboardPage.charts.phaseUnit}
                        isLoading={isChartsLoading}
                    />
                    {isChartsLoading && (
                        <div className="absolute inset-0 flex items-center justify-center bg-card/60">
                            <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                        </div>
                    )}
                </div>
            </Card>
            <FittingsTable {...tableProps} />
        </div>
    );
});

// Najważniejsze liczby wybranego dopasowania; pozostałe parametry są w tabeli
const FittingSummary = observer((props: {
    fitting: FittingDetails | null
}) => {
    const {fitting} = props;
    const headers = en.fittingsDashboardPage.columnHeaders;
    const names = en.fittingsDashboardPage.table;
    const results = fitting?.results;

    return (
        <div className="flex flex-wrap items-center justify-between gap-x-10 gap-y-4 border-b px-4 py-4">
            <div className="min-w-0 space-y-0.5">
                <h1 className="truncate text-lg font-semibold">
                    {fitting?.sample_name ?? en.fittingsDashboardPage.noFitting}
                </h1>
                {fitting && (
                    <p className="text-xs text-muted-foreground">
                        {format(fitting.created_at, "dd MMM yyyy, HH:mm", { locale: enGB })} · {fitting.user.display_name}
                    </p>
                )}
            </div>
            <dl className="flex flex-wrap gap-x-10 gap-y-4">
                <SummaryValue {...headers.k2} name={names.k2} value={results && formatTableNumber(results.k2)} />
                <SummaryValue {...headers.r32} name={names.r32} value={results && formatTableNumber(results.r32)} />
                <SummaryValue {...headers.r2Amp} name={names.r2Amp} value={results && formatTableNumber(results.r2Amp, 4)} />
                <SummaryValue {...headers.r2Phase} name={names.r2Phase} value={results && formatTableNumber(results.r2Phase, 4)} />
            </dl>
        </div>
    );
});

const SummaryValue = observer((props: {
    label: string
    unit?: string
    // pełna nazwa w podpowiedzi
    name: string
    value: string | undefined
}) => {
    const {label, unit, name, value} = props;

    return (
        <div title={name}>
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="flex items-baseline gap-1.5 whitespace-nowrap">
                <span className="text-2xl font-light tracking-tight tabular-nums">{value ?? "—"}</span>
                {unit && <span className="text-xs text-muted-foreground">{unit}</span>}
            </dd>
        </div>
    );
});

const FittingsPtrChart = observer((props : {
    title: string
    yLabel: string
    unit: string
    series: ChartSeries[]
    difference: ChartSeries
    differenceUnit: string
    isLoading: boolean
}) => {
    const { title, yLabel, unit, series, difference, differenceUnit, isLoading } = props;

    return (
        <div className="min-w-0 space-y-2 p-4">
            <h2 className="text-xs font-medium tracking-wide text-muted-foreground">{title}</h2>
            {series.length ? (
                <MultiLineChart
                    series={series}
                    yLabel={yLabel}
                    unit={unit}
                    xLabel={en.fittingsDashboardPage.charts.frequency}
                    xUnit={en.fittingsDashboardPage.charts.frequencyUnit}
                    difference={difference}
                    differenceUnit={differenceUnit}
                />
            ) : (
                <div className="flex h-[340px] items-center justify-center text-xs text-muted-foreground">
                    {!isLoading && en.fittingsDashboardPage.charts.noSelection}
                </div>
            )}
        </div>
    )
});

const FittingsTable = observer((props: FittingsTableProps) => {

    const {initialData, columns, pageCount, total, columnVisibility, onColumnVisibilityChange, pagination, onPaginationChange, onSortingChange, sorting, rowSelection, onRowSelectionChange, isLoading,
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
        manualSorting: true,
        // lista ma zawsze jakąś kolejność, więc kliknięcia przełączają tylko rosnąco/malejąco
        enableSortingRemoval: false,
        enableMultiSort: false,
        pageCount,
        state: {
            sorting,
            columnVisibility,
            pagination,
            rowSelection,
        },
        enableRowSelection: true,
        enableMultiRowSelection: false,
        getRowId: (row) => row.hash,
        onSortingChange: onSortingChange,
        onColumnVisibilityChange,
        onPaginationChange,
        onRowSelectionChange
    });

    return (
        <Card className="gap-0 py-0">
            <FittingsTableFilters
                table={table}
                columnVisibility={columnVisibility}
                columnFilters={columnFilters}
                onColumnFiltersChange={onColumnFiltersChange}
                getFilterValue={getFilterValue}
                setFilterValue={setFilterValue}
                userOptions={userOptions}
            />
            <div className="w-full max-w-full overflow-x-auto">
                <Table className="w-full min-w-[750px] text-[0.8rem] [&_tr>*:first-child]:pl-4 [&_tr>*:last-child]:pr-4">
                    <TableHeader className="top-0 z-20 bg-muted/50 [&_th]:h-10 [&_th]:text-xs [&_th]:font-medium [&_th]:text-muted-foreground">
                        {table.getHeaderGroups().map((headerGroup) => (
                            <TableRow key={headerGroup.id}>
                                {headerGroup.headers.map((header) => {
                                    return (
                                        <SortableHead
                                            key={header.id}
                                            colSpan={header.colSpan}
                                            canSort={header.column.getCanSort()}
                                            sorted={header.column.getIsSorted()}
                                            onSort={header.column.getToggleSortingHandler()}
                                        >
                                            {header.isPlaceholder ? null : (
                                                <FlexRender header={header} />
                                            )}
                                        </SortableHead>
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
            <DataTableFooter table={table} total={total} />
        </Card>
    )

})

const FittingsTableFilters = observer((props: {
    table: any;
    columnVisibility: ColumnVisibilityState;
    columnFilters: ColumnFiltersState;
    onColumnFiltersChange: (filters: ColumnFiltersState) => void;
    getFilterValue: <T>(filters: ColumnFiltersState, id: string) => (T | undefined);
    setFilterValue: (filters: ColumnFiltersState, id: string, value: unknown) => ColumnFilter[];
    userOptions: FilterOption[];
}) => {
    const {table, columnVisibility, columnFilters, onColumnFiltersChange, getFilterValue, setFilterValue, userOptions} = props;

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
                <div className="ml-auto">
                    <ColumnVisibilityMenu table={table} columnVisibility={columnVisibility} labels={columnLabels} />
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

const columnLabels: Record<string, string> = {
    [fittingsTableColumns.time]: en.fittingsDashboardPage.table.timeColumn,
    [fittingsTableColumns.sampleName]: en.fittingsDashboardPage.table.sampleColumn,
    [fittingsTableColumns.user]: en.fittingsDashboardPage.table.userColumn,
    [fittingsTableColumns.anisotropyRatio]: en.fittingsDashboardPage.table.anisotropyRatio,
    [fittingsTableColumns.k2]: en.fittingsDashboardPage.table.k2,
    [fittingsTableColumns.r32]: en.fittingsDashboardPage.table.r32,
    [fittingsTableColumns.k3]: en.fittingsDashboardPage.table.k3,
    [fittingsTableColumns.kParallel]: en.fittingsDashboardPage.table.kParallel,
    [fittingsTableColumns.r2Amp]: en.fittingsDashboardPage.table.r2Amp,
    [fittingsTableColumns.r2Phase]: en.fittingsDashboardPage.table.r2Phase,
    [fittingsTableColumns.resNorm]: en.fittingsDashboardPage.table.resNorm,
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
            {row.getVisibleCells().map((cell) => (
                <TableCell key={cell.id} className="py-1">
                    <FlexRender cell={cell}/>
                </TableCell>
            ))}
        </TableRow>
    );
});

export default FittingsDashboardPage;