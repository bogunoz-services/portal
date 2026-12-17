import {observer} from "mobx-react-lite";
import {z} from "zod";
import {fittingsTableFeatures, fittingsTableSchema} from "@/features/fittings/fittings-table-schema.ts";
import {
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
import {Card, CardContent, CardHeader, CardTitle} from "@/components/ui/card.tsx";
import {en} from "@/text/en.ts";
import MultiLineChart, {type ChartSeries} from "@/components/layout/charts/MultiLineChart.tsx";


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
}

interface FittingsDashboardPageProps extends FittingsTableProps {
}

const freqs = Array.from({length: 60}, (_, i) => 10 ** (i / 12)); // 1 Hz ... ~100 kHz

const noise = (s: number) => (Math.random() - 0.5) * s;

const ampFit = (f: number) => 1 / Math.sqrt(1 + (f / 500) ** 2);
const phaseFit = (f: number) => -Math.atan(f / 500) * (180 / Math.PI);

export const mockAmplitude: ChartSeries[] = [
    {
        name: "Experiment",
        data: freqs.map(f => [f, ampFit(f) * (1 + noise(0.06))]),
    },
    {
        name: "Fit",
        data: freqs.map(f => [f, ampFit(f)]),
    },
];

export const mockPhase: ChartSeries[] = [
    {
        name: "Experiment",
        data: freqs.map(f => [f, phaseFit(f) + noise(3)]),
    },
    {
        name: "Fit",
        data: freqs.map(f => [f, phaseFit(f)]),
    },
];

const FittingsDashboardPage = observer((props: FittingsDashboardPageProps) => {

    return (
        <div className="flex flex-col gap-4 pt-6">
            <FittingsTable {...props} />
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">

                <FittingsPtrChart
                    title={en.fittingsDashboardPage.charts.amplitudeChart}
                    unit="a.u."
                    xUnit="Hz"
                    series={mockAmplitude}
                />
                <FittingsPtrChart
                    title={en.fittingsDashboardPage.charts.phaseChart}
                    unit="°"
                    xUnit="Hz"
                    series={mockPhase}
                />
            </div>
        </div>

    );
});


const FittingsPtrChart = observer((props : {
    title: string
    unit: string;
    series: ChartSeries[];
    xUnit?: string;
    minimal?: boolean;
    height?: number;
}) => {
    const { title , unit, series, xUnit, minimal, height } = props;

   return (
       <Card className="shadow-none">
           <CardHeader>
               <CardTitle className="text-xs font-medium tracking-wide text-muted-foreground">{title}</CardTitle>
           </CardHeader>
           <CardContent>
                <MultiLineChart
                    unit={unit}
                    series={series}
                    xUnit={xUnit}
                    minimal={minimal}
                    height={height}
                />
           </CardContent>
       </Card>
   )
});

const FittingsTable = observer((props: FittingsTableProps) => {

    const {initialData, columns, pageCount, pagination, onPaginationChange, onSortingChange, sorting, rowSelection, onRowSelectionChange, isLoading} = props;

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
                                    {en.fittingsDashboardPage.empty}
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