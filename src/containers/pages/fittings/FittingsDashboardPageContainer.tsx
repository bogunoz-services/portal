import {observer} from "mobx-react-lite";
import FittingsDashboardPage from "@/components/pages/fittings/FittingsDashboardPage.tsx";
import {useCallback, useEffect, useMemo, useRef, useState} from "react";
import {z} from "zod";
import {
    type ColumnFiltersState,
    createColumnHelper,
    type OnChangeFn,
    type PaginationState,
    type RowSelectionState,
    type SortingState
} from "@tanstack/react-table";
import {
    fittingsHiddenColumns,
    fittingsTableColumns,
    fittingsTableFeatures,
    type fittingsTableSchema
} from "@/features/fittings/fittings-table-schema.ts";
import {useColumnVisibility} from "@/hooks/use-column-visibility.ts";
import {en} from "@/text/en.ts";
import DateCell from "@/components/layout/data-table/DateCell.tsx";
import {NumberCell, NumberHeader} from "@/components/layout/data-table/NumberCell.tsx";
import {formatTableNumber} from "@/lib/number-format.ts";
import UserCell from "@/components/layout/data-table/UserCell.tsx";
import {notify} from "@/lib/notify.ts";
import type {FittingsStoreInterface} from "@/stores/fittings-store.ts";
import type {Fitting} from "@/models/fitting/fitting.ts";
import type {FittingDetails} from "@/models/fitting/fitting-details.ts";
import type {ChartPoint, ChartSeries} from "@/components/layout/charts/MultiLineChart.tsx";
import type {FilterOption} from "@/models/filter/filter-value.ts";


export interface FittingsDashboardPageContainerProps {
    fittingsStore: FittingsStoreInterface
}

const NOTIFICATION_IDS = {
    fittingsLoad: "fittings-load",
    fittingLoad: "fitting-load",
};

type FittingRow = z.infer<typeof fittingsTableSchema>;

const toRow = (fitting: Fitting): FittingRow => ({
    hash: fitting.hash,
    time: fitting.created_at.toISOString(),
    sampleName: fitting.sample_name,
    user: {
        uid: fitting.user.uid,
        displayName: fitting.user.display_name,
        avatarUrl: fitting.user.avatar_url,
    },
    anisotropyRatio: fitting.results.anisotropy,
    k2: fitting.results.k2,
    r32: fitting.results.r32,
    k3: fitting.results.k3,
    kParallel: fitting.results.kParallel,
    r2Amp: fitting.results.r2Amp,
    r2Phase: fitting.results.r2Phase,
    resNorm: fitting.results.res_norm,
});

const toSeries = (curves: FittingDetails["amplitude"]): ChartSeries[] => [
    {name: en.fittingsDashboardPage.charts.experiment, data: curves.experiment, pointsOnly: true},
    {name: en.fittingsDashboardPage.charts.fit, data: curves.fit},
];

// Pomiar minus model w tych samych częstotliwościach (ptr-service liczy model w punktach pomiaru)
const toDifference = (
    curves: FittingDetails["amplitude"] | undefined,
    subtract: (experiment: number, fit: number) => number,
): ChartSeries => {
    const fit = new Map(curves?.fit);

    return {
        name: en.fittingsDashboardPage.charts.difference,
        data: (curves?.experiment ?? []).flatMap(([x, y]) => {
            const model = fit.get(x);
            return model === undefined ? [] : [[x, subtract(y, model)] as ChartPoint];
        }),
    };
};

// Amplituda maleje z częstotliwością, więc różnica w procentach modelu jest porównywalna w całym zakresie
const relativeDifference = (experiment: number, fit: number) => fit === 0 ? 0 : (experiment - fit) / fit * 100;

// Faza jest okresowa: 179° i -179° różnią się o 2°, a nie o 358°
const phaseDifferenceOf = (experiment: number, fit: number) => {
    const difference = (experiment - fit) % 360;
    if (difference > 180) return difference - 360;
    if (difference < -180) return difference + 360;
    return difference;
};

const FittingsDashboardPageContainer = observer((props: FittingsDashboardPageContainerProps) => {
    const {fittingsStore} = props;

    const [data, setData] = useState<FittingRow[]>([]);
    const [pageCount, setPageCount] = useState(0);
    const [total, setTotal] = useState(0);
    const [columnVisibility, setColumnVisibility] = useColumnVisibility("fittings-table-columns", fittingsHiddenColumns);
    const [isLoading, setIsLoading] = useState(false);
    const [pagination, setPagination] = useState<PaginationState>({
        pageIndex: 0,
        pageSize: 10,
    });
    const [sorting, setSorting] = useState<SortingState>([{id: fittingsTableColumns.time, desc: true}]);
    const [reloadKey, setReloadKey] = useState(0);
    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
    const [userOptions, setUserOptions] = useState<FilterOption[]>([]);
    // filtry z ostatniego wczytania listy: po ich zmianie wykres ma pokazać rekord z wyników
    const loadedFiltersRef = useRef<ColumnFiltersState>(columnFilters);

    const [details, setDetails] = useState<FittingDetails | null>(null);
    const [isDetailsLoading, setIsDetailsLoading] = useState(false);
    const [detailsReloadKey, setDetailsReloadKey] = useState(0);

    const selectedHash = fittingsStore.getSelectedFittingHash();

    // Zaznaczenie trzymamy w store (przeżywa zmianę strony), tabela dostaje je jako stan kontrolowany
    const rowSelection = useMemo<RowSelectionState>(
        () => (selectedHash ? {[selectedHash]: true} : {}),
        [selectedHash]
    );

    const onRowSelectionChange: OnChangeFn<RowSelectionState> = useCallback((updater) => {
        const next = typeof updater === "function" ? updater(rowSelection) : updater;
        const hash = Object.keys(next).find((key) => next[key]);
        // kliknięcie wiersza zawsze zaznacza, więc odznaczenia nie ma; pusty wybór ignorujemy
        if (hash) {
            fittingsStore.selectFitting(hash);
        }
    }, [fittingsStore, rowSelection]);

    // Autorzy wyników do filtra "User"
    useEffect(() => {
        const load = async () => {
            try {
                const users = await fittingsStore.getFittingUsers();
                setUserOptions(users.map((user) => ({value: user.uid, label: user.display_name})));
            } catch {
                setUserOptions([]);
            }
        };

        load();
    }, [fittingsStore, reloadKey]);

    // Historia dopasowań. Odczekujemy 300 ms, żeby pisanie w wyszukiwarce nie wysyłało zapytania na każdy znak
    useEffect(() => {
        let cancelled = false;
        setIsLoading(true);

        const load = async () => {
            try {
                const {items, total} = await fittingsStore.listFittings(
                    columnFilters,
                    sorting,
                    pagination.pageIndex,
                    pagination.pageSize,
                );
                if (cancelled) return;

                setData(items.map(toRow));
                setTotal(total);
                setPageCount(Math.ceil(total / pagination.pageSize));
                notify.dismiss(NOTIFICATION_IDS.fittingsLoad);

                // Bez wybranego rekordu pokazujemy pierwszy z listy (domyślnie najnowszy), żeby wykresy nie były puste.
                // Po zmianie filtrów to samo, gdy wybrany rekord nie spełnia już filtrów
                const filtersChanged = loadedFiltersRef.current !== columnFilters;
                loadedFiltersRef.current = columnFilters;

                const selected = fittingsStore.getSelectedFittingHash();
                const selectedVisible = items.some((item) => item.hash === selected);
                if (items.length > 0 && (selected === null || (filtersChanged && !selectedVisible))) {
                    fittingsStore.selectFitting(items[0].hash);
                }
            } catch {
                if (!cancelled) {
                    notify.error(en.notifications.fittingsLoad.error, {
                        id: NOTIFICATION_IDS.fittingsLoad,
                        onRetry: () => setReloadKey((key) => key + 1),
                    });
                }
            } finally {
                if (!cancelled) {
                    setIsLoading(false);
                }
            }
        };

        const timeoutId = setTimeout(load, 300);

        return () => {
            cancelled = true;
            clearTimeout(timeoutId);
        };
    }, [fittingsStore, columnFilters, sorting, pagination.pageIndex, pagination.pageSize, reloadKey]);

    // Nowe filtry -> wracamy na pierwszą stronę
    useEffect(() => {
        setPagination((prev) => ({ ...prev, pageIndex: 0 }));
    }, [columnFilters, sorting]);

    const getFilterValue = useCallback(
        <T,>(filters: ColumnFiltersState, id: string): T | undefined => {
            return filters.find((f) => f.id === id)?.value as T | undefined;
    }, []);

    const setFilterValue = useCallback((filters: ColumnFiltersState, id: string, value: unknown) => {
        const withoutId = filters.filter((f) => f.id !== id);
        if (value === undefined || value === "" || value === null) {
            return withoutId;
        }
        return [...withoutId, { id, value }];
    }, [])

    // Krzywe wybranego rekordu
    useEffect(() => {
        if (selectedHash === null) {
            setDetails(null);
            return;
        }

        let cancelled = false;
        setIsDetailsLoading(true);

        const load = async () => {
            try {
                const fitting = await fittingsStore.getFitting(selectedHash);
                if (cancelled) return;

                setDetails(fitting);
                notify.dismiss(NOTIFICATION_IDS.fittingLoad);
            } catch {
                // zostawiamy poprzednie krzywe, żeby wykres nie znikał przy chwilowym błędzie
                if (!cancelled) {
                    notify.error(en.notifications.fittingLoad.error, {
                        id: NOTIFICATION_IDS.fittingLoad,
                        onRetry: () => setDetailsReloadKey((key) => key + 1),
                    });
                }
            } finally {
                if (!cancelled) {
                    setIsDetailsLoading(false);
                }
            }
        };

        load();

        return () => {
            cancelled = true;
        };
    }, [fittingsStore, selectedHash, detailsReloadKey]);

    const columnHelper = createColumnHelper<
        typeof fittingsTableFeatures,
        FittingRow
    >()

    const columns = columnHelper.columns([
        columnHelper.accessor((row) => row.time, {
            id: fittingsTableColumns.time,
            sortDescFirst: true,
            header: en.fittingsDashboardPage.table.timeColumn,
            cell: ({row}) => (
                <DateCell
                    value={row.original.time}
                />
            ),
        }),
        columnHelper.accessor((row) => row.sampleName, {
            id: fittingsTableColumns.sampleName,
            sortDescFirst: false,
            header: en.fittingsDashboardPage.table.sampleColumn,
            cell: ({ getValue }) => (
                <div className="text-left font-medium">{getValue()}</div>
            ),
        }),
        columnHelper.accessor((row) => row.user, {
            id: fittingsTableColumns.user,
            sortDescFirst: false,
            header: en.fittingsDashboardPage.table.userColumn,
            cell: ({row}) => (
                <UserCell
                    displayName={row.original.user.displayName}
                    avatarUrl={row.original.user.avatarUrl}
                />
            ),
        }),
        columnHelper.accessor((row) => row.anisotropyRatio, {
            id: fittingsTableColumns.anisotropyRatio,
            sortDescFirst: true,
            header: () => (
                <NumberHeader {...en.fittingsDashboardPage.columnHeaders.anisotropyRatio} hint={en.fittingsDashboardPage.table.anisotropyRatio} />
            ),
            cell: ({ getValue }) => (
                <NumberCell>{formatTableNumber(getValue())}</NumberCell>
            ),
        }),
        columnHelper.accessor((row) => row.k2, {
            id: fittingsTableColumns.k2,
            sortDescFirst: true,
            header: () => (
                <NumberHeader {...en.fittingsDashboardPage.columnHeaders.k2} hint={en.fittingsDashboardPage.table.k2} />
            ),
            cell: ({ getValue }) => (
                <NumberCell>{formatTableNumber(getValue())}</NumberCell>
            ),
        }),
        columnHelper.accessor((row) => row.r32, {
            id: fittingsTableColumns.r32,
            sortDescFirst: true,
            header: () => (
                <NumberHeader {...en.fittingsDashboardPage.columnHeaders.r32} hint={en.fittingsDashboardPage.table.r32} />
            ),
            cell: ({ getValue }) => (
                <NumberCell>{formatTableNumber(getValue())}</NumberCell>
            ),
        }),
        columnHelper.accessor((row) => row.k3, {
            id: fittingsTableColumns.k3,
            sortDescFirst: true,
            header: () => (
                <NumberHeader {...en.fittingsDashboardPage.columnHeaders.k3} hint={en.fittingsDashboardPage.table.k3} />
            ),
            cell: ({ getValue }) => (
                <NumberCell>{formatTableNumber(getValue())}</NumberCell>
            ),
        }),
        columnHelper.accessor((row) => row.kParallel, {
            id: fittingsTableColumns.kParallel,
            sortDescFirst: true,
            header: () => (
                <NumberHeader {...en.fittingsDashboardPage.columnHeaders.kParallel} hint={en.fittingsDashboardPage.table.kParallel} />
            ),
            cell: ({ getValue }) => (
                <NumberCell>{formatTableNumber(getValue())}</NumberCell>
            ),
        }),
        columnHelper.accessor((row) => row.r2Amp, {
            id: fittingsTableColumns.r2Amp,
            sortDescFirst: true,
            header: () => (
                <NumberHeader {...en.fittingsDashboardPage.columnHeaders.r2Amp} hint={en.fittingsDashboardPage.table.r2Amp} />
            ),
            cell: ({ getValue }) => (
                <NumberCell>{formatTableNumber(getValue(), 4)}</NumberCell>
            ),
        }),
        columnHelper.accessor((row) => row.r2Phase, {
            id: fittingsTableColumns.r2Phase,
            sortDescFirst: true,
            header: () => (
                <NumberHeader {...en.fittingsDashboardPage.columnHeaders.r2Phase} hint={en.fittingsDashboardPage.table.r2Phase} />
            ),
            cell: ({ getValue }) => (
                <NumberCell>{formatTableNumber(getValue(), 4)}</NumberCell>
            ),
        }),
        columnHelper.accessor((row) => row.resNorm, {
            id: fittingsTableColumns.resNorm,
            sortDescFirst: true,
            header: () => (
                <NumberHeader {...en.fittingsDashboardPage.columnHeaders.resNorm} hint={en.fittingsDashboardPage.table.resNorm} />
            ),
            cell: ({ getValue }) => (
                <NumberCell>{formatTableNumber(getValue())}</NumberCell>
            ),
        }),
    ])

    const amplitudeSeries = useMemo(() => (details ? toSeries(details.amplitude) : []), [details]);
    const amplitudeDifference = useMemo(() => toDifference(details?.amplitude, relativeDifference), [details]);
    const phaseSeries = useMemo(() => (details ? toSeries(details.phase) : []), [details]);
    const phaseDifference = useMemo(() => toDifference(details?.phase, phaseDifferenceOf), [details]);

    return (
        <FittingsDashboardPage
            initialData={data}
            columns={columns}

            pageCount={pageCount}
            total={total}
            pagination={pagination}
            onPaginationChange={setPagination}

            columnVisibility={columnVisibility}
            onColumnVisibilityChange={setColumnVisibility}

            sorting={sorting}
            onSortingChange={setSorting}

            rowSelection={rowSelection}
            onRowSelectionChange={onRowSelectionChange}

            isLoading={isLoading}

            columnFilters={columnFilters}
            onColumnFiltersChange={setColumnFilters}
            getFilterValue={getFilterValue}
            setFilterValue={setFilterValue}
            userOptions={userOptions}

            selectedFitting={details}
            amplitudeSeries={amplitudeSeries}
            amplitudeDifference={amplitudeDifference}
            phaseSeries={phaseSeries}
            phaseDifference={phaseDifference}
            isChartsLoading={isDetailsLoading}
        />
    );
})

export default FittingsDashboardPageContainer;
