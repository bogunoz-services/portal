import {observer} from "mobx-react-lite";
import DataTablePage from "@/components/pages/daqs/DataTablePage.tsx";
import {z} from "zod"
import {dataTableColumns, type dataTableSchema, dataTableFeatures} from "@/features/daqqs/data-table.schema.ts";
import {
    type ColumnFiltersState,
    type ColumnVisibilityState,
    createColumnHelper,
    type PaginationState,
    type SortingState
} from "@tanstack/react-table";
import {en} from "@/text/en.ts";
import DeviceCell from "@/components/layout/data-table/DeviceCell.tsx";
import type {LogoKey} from "@/models/device/device.ts";
import DateCell from "@/components/layout/data-table/DateCell.tsx";
import {useCallback, useEffect, useState} from "react";
import {notify} from "@/lib/notify.ts";
import { Button } from "@/components/ui/button.tsx";
import {ArrowDown, ArrowUp, ArrowUpDown} from "lucide-react";
import type {ExperimentStoreInterface} from "@/stores/experiment-store.ts";
import type {FilterOption} from "@/models/filter/filter-value.ts";


export interface DataTablePageProps {
    experimentStore: ExperimentStoreInterface;
}


const DataTablePageContainer = observer((props: DataTablePageProps) => {
    const { experimentStore } = props;

    const [data, setData] = useState<z.infer<typeof dataTableSchema>[]>([]);
    const [pageCount, setPageCount] = useState(0);
    const [isLoading, setIsLoading] = useState(false);
    const [pagination, setPagination] = useState<PaginationState>({
        pageIndex: 0,
        pageSize: 10,
    });
    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
    const [columnVisibility, setColumnVisibility] = useState<ColumnVisibilityState>({});
    const [sorting, setSorting] = useState<SortingState>([]);
    const [reloadKey, setReloadKey] = useState(0);
    const [deviceOptions, setDeviceOptions] = useState<FilterOption[]>([]);

    // Urządzenia do listy w filtrze; filtr "device" po stronie serwisu dopasowuje nazwę
    useEffect(() => {
        const load = async () => {
            try {
                const devices = await experimentStore.getAllDevices();
                setDeviceOptions(devices.map((device) => ({value: device.name, label: device.name})));
            } catch {
                setDeviceOptions([]);
            }
        };

        load();
    }, [experimentStore]);


    useEffect(() => {
        let cancelled = false;
        setIsLoading(true);


        const timeoutId = setTimeout(async () => {
            try {
                const {items, total} = await experimentStore.listMeasurements(
                    columnFilters,
                    pagination.pageIndex,
                    pagination.pageSize,
                );
                if (cancelled) return;

               console.warn({items, total})

                setData(items);
                setPageCount(Math.ceil(total / pagination.pageSize));
            } catch (err) {
                if (!cancelled) {
                    notify.error(en.notifications.measurementsLoad.error, {
                        id: "measurements-load",
                        onRetry: () => setReloadKey((key) => key + 1),
                    });
                }
            } finally {
                if (!cancelled) {
                    setIsLoading(false);
                }
            }
        }, 300);

        return () => {
            cancelled = true;
            clearTimeout(timeoutId);
        };
    }, [experimentStore, pagination.pageIndex, pagination.pageSize, columnFilters, reloadKey]);

    useEffect(() => {
        setPagination((prev) => ({ ...prev, pageIndex: 0 }));
    }, [columnFilters]);


    const columnHelper = createColumnHelper<
        typeof dataTableFeatures,
        z.infer<typeof dataTableSchema>
    >()

    const columns = columnHelper.columns([
      /*  columnHelper.accessor((row) => row.user.name, {
            id: dataTableFields.user,
            header: en.dataTablePage.table.userColumn,
            cell: ({ row }) => (
                <UserCell
                    name={row.original.user.name}
                    avatarKey={row.original.user.avatarKey}
                />
            ),
        }),*/
        columnHelper.accessor((row) => row.time, {
            id: dataTableColumns.time,
            header: en.dataTablePage.table.timeColumn,
            enableSorting: true,
            cell: ({row}) => (
               <DateCell
                   value={row.original.time}
               />
            ),
        }),
        columnHelper.accessor((row) => row.device.name, {
            id: dataTableColumns.device,
            header: ({ column }) => {
                const sorted = column.getIsSorted();

                return (
                    <Button
                        variant="ghost"
                        onClick={column.getToggleSortingHandler()}
                    >
                        Device
                        {sorted === "asc" ? (
                            <ArrowUp className="ml-2 h-4 w-4" />
                        ) : sorted === "desc" ? (
                            <ArrowDown className="ml-2 h-4 w-4" />
                        ) : (
                            <ArrowUpDown className="ml-2 h-4 w-4" />
                        )}
                    </Button>
                );
            },
            enableSorting: true,
            cell: ({row}) => (
                <DeviceCell
                    name={row.original.device.name}
                    logo={row.original.device.logo as LogoKey}
                />
            ),
        }),
        columnHelper.accessor((row) => row.t1, {
            id: dataTableColumns.t1,
            header: () => (
                <div className="text-left">{en.dataTablePage.table.thermocouple_1Column}</div>
            ),
            cell: ({ getValue }) => (
                <div className="text-left tabular-nums">{getValue().toFixed(4)}</div>
            ),
        }),
        columnHelper.accessor((row) => row.t2, {
            id: dataTableColumns.t2,
            header: () => (
                <div className="text-left">{en.dataTablePage.table.thermocouple_2Column}</div>
            ),
            cell: ({ getValue }) => (
                <div className="text-left tabular-nums">{getValue().toFixed(4)}</div>
            ),
        }),
        columnHelper.accessor((row) => row.voltage, {
            id: dataTableColumns.voltage,
            header: () => (
                <div className="text-left">{en.dataTablePage.table.voltageColumn}</div>
            ),
            cell: ({ getValue }) => (
                <div className="text-left tabular-nums">{getValue().toFixed(4)}</div>
            ),
        }),
    ]);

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

    return (
        <DataTablePage
            initialData={data}
            columns={columns}

            pageCount={pageCount}
            pagination={pagination}
            onPaginationChange={setPagination}

            columnVisibility={columnVisibility}
            onColumnVisibilityChange={setColumnVisibility}

            columnFilters={columnFilters}
            onColumnFilterChange={setColumnFilters}

            sorting={sorting}
            onSortingChange={setSorting}

            getFilterValue={getFilterValue}
            setFilterValue={setFilterValue}

            isLoading={isLoading}

            deviceOptions={deviceOptions}
        />
    );
});

export default DataTablePageContainer;