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
    fittingsTableColumns,
    fittingsTableFeatures,
    type fittingsTableSchema
} from "@/features/fittings/fittings-table-schema.ts";
import {en} from "@/text/en.ts";
import DateCell from "@/components/layout/data-table/DateCell.tsx";
import UserCell from "@/components/layout/data-table/UserCell.tsx";
import {notify} from "@/lib/notify.ts";
import type {FittingsStoreInterface} from "@/stores/fittings-store.ts";
import type {Fitting} from "@/models/fitting/fitting.ts";
import type {FittingDetails} from "@/models/fitting/fitting-details.ts";
import type {ChartSeries} from "@/components/layout/charts/MultiLineChart.tsx";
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

// Wartości od 1e-9 (R32) do 1e6, więc bardzo małe i bardzo duże w zapisie naukowym
const formatValue = (value: number) => {
    const magnitude = Math.abs(value);
    if (value === 0 || (magnitude >= 1e-2 && magnitude < 1e4)) {
        return value.toFixed(3);
    }
    return value.toExponential(2);
};

const toSeries = (curves: FittingDetails["amplitude"]): ChartSeries[] => [
    {name: en.fittingsDashboardPage.charts.experiment, data: curves.experiment},
    {name: en.fittingsDashboardPage.charts.fit, data: curves.fit},
];

const FittingsDashboardPageContainer = observer((props: FittingsDashboardPageContainerProps) => {
    const {fittingsStore} = props;

    const [data, setData] = useState<FittingRow[]>([]);
    const [pageCount, setPageCount] = useState(0);
    const [isLoading, setIsLoading] = useState(false);
    const [pagination, setPagination] = useState<PaginationState>({
        pageIndex: 0,
        pageSize: 10,
    });
    const [sorting, setSorting] = useState<SortingState>([]);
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
                    pagination.pageIndex,
                    pagination.pageSize,
                );
                if (cancelled) return;

                setData(items.map(toRow));
                setPageCount(Math.ceil(total / pagination.pageSize));
                notify.dismiss(NOTIFICATION_IDS.fittingsLoad);

                // Bez wybranego rekordu pokazujemy najnowszy, żeby wykresy nie były puste.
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
    }, [fittingsStore, columnFilters, pagination.pageIndex, pagination.pageSize, reloadKey]);

    // Nowe filtry -> wracamy na pierwszą stronę
    useEffect(() => {
        setPagination((prev) => ({ ...prev, pageIndex: 0 }));
    }, [columnFilters]);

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
            header: en.fittingsDashboardPage.table.timeColumn,
            enableSorting: true,
            cell: ({row}) => (
                <DateCell
                    value={row.original.time}
                />
            ),
        }),
        columnHelper.accessor((row) => row.sampleName, {
            id: fittingsTableColumns.sampleName,
            header: en.fittingsDashboardPage.table.sampleColumn,
            cell: ({ getValue }) => (
                <div className="text-left font-medium">{getValue()}</div>
            ),
        }),
        columnHelper.accessor((row) => row.user, {
            id: fittingsTableColumns.user,
            header: en.fittingsDashboardPage.table.userColumn,
            enableSorting: false,
            cell: ({row}) => (
                <UserCell
                    displayName={row.original.user.displayName}
                    avatarUrl={row.original.user.avatarUrl}
                />
            ),
        }),
        columnHelper.accessor((row) => row.anisotropyRatio, {
            id: fittingsTableColumns.anisotropyRatio,
            header: () => (
                <div className="text-left">{en.fittingsDashboardPage.table.anisotropyRatio}</div>
            ),
            cell: ({ getValue }) => (
                <div className="text-left tabular-nums">{formatValue(getValue())}</div>
            ),
        }),
        columnHelper.accessor((row) => row.k2, {
            id: fittingsTableColumns.k2,
            header: () => (
                <div className="text-left">{en.fittingsDashboardPage.table.k2}</div>
            ),
            cell: ({ getValue }) => (
                <div className="text-left tabular-nums">{formatValue(getValue())}</div>
            ),
        }),
        columnHelper.accessor((row) => row.r32, {
            id: fittingsTableColumns.r32,
            header: () => (
                <div className="text-left">{en.fittingsDashboardPage.table.r32}</div>
            ),
            cell: ({ getValue }) => (
                <div className="text-left tabular-nums">{formatValue(getValue())}</div>
            ),
        }),
        columnHelper.accessor((row) => row.k3, {
            id: fittingsTableColumns.k3,
            header: () => (
                <div className="text-left">{en.fittingsDashboardPage.table.k3}</div>
            ),
            cell: ({ getValue }) => (
                <div className="text-left tabular-nums">{formatValue(getValue())}</div>
            ),
        }),
        columnHelper.accessor((row) => row.kParallel, {
            id: fittingsTableColumns.kParallel,
            header: () => (
                <div className="text-left">{en.fittingsDashboardPage.table.kParallel}</div>
            ),
            cell: ({ getValue }) => (
                <div className="text-left tabular-nums">{formatValue(getValue())}</div>
            ),
        }),
        columnHelper.accessor((row) => row.r2Amp, {
            id: fittingsTableColumns.r2Amp,
            header: () => (
                <div className="text-left">{en.fittingsDashboardPage.table.r2Amp}</div>
            ),
            cell: ({ getValue }) => (
                <div className="text-left tabular-nums">{formatValue(getValue())}</div>
            ),
        }),
        columnHelper.accessor((row) => row.r2Phase, {
            id: fittingsTableColumns.r2Phase,
            header: () => (
                <div className="text-left">{en.fittingsDashboardPage.table.r2Phase}</div>
            ),
            cell: ({ getValue }) => (
                <div className="text-left tabular-nums">{formatValue(getValue())}</div>
            ),
        }),
        columnHelper.accessor((row) => row.resNorm, {
            id: fittingsTableColumns.resNorm,
            header: () => (
                <div className="text-left">{en.fittingsDashboardPage.table.resNorm}</div>
            ),
            cell: ({ getValue }) => (
                <div className="text-left tabular-nums">{formatValue(getValue())}</div>
            ),
        }),
    ])

    const amplitudeSeries = useMemo(() => (details ? toSeries(details.amplitude) : []), [details]);
    const phaseSeries = useMemo(() => (details ? toSeries(details.phase) : []), [details]);

    return (
        <FittingsDashboardPage
            initialData={data}
            columns={columns}

            pageCount={pageCount}
            pagination={pagination}
            onPaginationChange={setPagination}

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
            phaseSeries={phaseSeries}
            isChartsLoading={isDetailsLoading}
        />
    );
})

export default FittingsDashboardPageContainer;
