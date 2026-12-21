import {observer} from "mobx-react-lite";
import DataTablePage from "@/components/pages/daqs/DataTablePage.tsx";
import {z} from "zod"
import {dataTableColumns, type dataTableSchema, dataTableFeatures} from "@/features/daqqs/data-table.schema.ts";
import {
    type ColumnFiltersState,
    createColumnHelper,
    type PaginationState,
    type SortingState
} from "@tanstack/react-table";
import {useColumnVisibility} from "@/hooks/use-column-visibility.ts";
import {en} from "@/text/en.ts";
import DeviceCell from "@/components/layout/data-table/DeviceCell.tsx";
import type {LogoKey} from "@/models/device/device.ts";
import DateCell from "@/components/layout/data-table/DateCell.tsx";
import {NumberCell, NumberHeader} from "@/components/layout/data-table/NumberCell.tsx";
import {formatTableNumber} from "@/lib/number-format.ts";
import {useCallback, useEffect, useState} from "react";
import {notify} from "@/lib/notify.ts";
import type {ExperimentStoreInterface} from "@/stores/experiment-store.ts";
import type {FilterOption} from "@/models/filter/filter-value.ts";


export interface DataTablePageProps {
    experimentStore: ExperimentStoreInterface;
}


const DataTablePageContainer = observer((props: DataTablePageProps) => {
    const { experimentStore } = props;

    const [data, setData] = useState<z.infer<typeof dataTableSchema>[]>([]);
    const [pageCount, setPageCount] = useState(0);
    const [total, setTotal] = useState(0);
    const [isLoading, setIsLoading] = useState(false);
    const [pagination, setPagination] = useState<PaginationState>({
        pageIndex: 0,
        pageSize: 10,
    });
    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
    const [columnVisibility, setColumnVisibility] = useColumnVisibility("measurements-table-columns");
    const [sorting, setSorting] = useState<SortingState>([{id: dataTableColumns.time, desc: true}]);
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
                    sorting,
                    pagination.pageIndex,
                    pagination.pageSize,
                );
                if (cancelled) return;

               console.warn({items, total})

                setData(items);
                setTotal(total);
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
    }, [experimentStore, pagination.pageIndex, pagination.pageSize, columnFilters, sorting, reloadKey]);

    useEffect(() => {
        setPagination((prev) => ({ ...prev, pageIndex: 0 }));
    }, [columnFilters, sorting]);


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
            sortDescFirst: true,
            header: en.dataTablePage.table.timeColumn,
            cell: ({row}) => (
               <DateCell
                   value={row.original.time}
                   withSeconds
               />
            ),
        }),
        columnHelper.accessor((row) => row.device.name, {
            id: dataTableColumns.device,
            sortDescFirst: false,
            header: en.dataTablePage.table.deviceColumn,
            cell: ({row}) => (
                <DeviceCell
                    name={row.original.device.name}
                    logo={row.original.device.logo as LogoKey}
                />
            ),
        }),
        columnHelper.accessor((row) => row.t1, {
            id: dataTableColumns.t1,
            sortDescFirst: true,
            header: () => (
                <NumberHeader label={en.dataTablePage.table.thermocouple_1Column} unit={en.dataTablePage.units.temperature} />
            ),
            cell: ({ getValue }) => (
                <NumberCell>{formatTableNumber(getValue(), 4)}</NumberCell>
            ),
        }),
        columnHelper.accessor((row) => row.t2, {
            id: dataTableColumns.t2,
            sortDescFirst: true,
            header: () => (
                <NumberHeader label={en.dataTablePage.table.thermocouple_2Column} unit={en.dataTablePage.units.temperature} />
            ),
            cell: ({ getValue }) => (
                <NumberCell>{formatTableNumber(getValue(), 4)}</NumberCell>
            ),
        }),
        columnHelper.accessor((row) => row.voltage, {
            id: dataTableColumns.voltage,
            sortDescFirst: true,
            header: () => (
                <NumberHeader label={en.dataTablePage.table.voltageColumn} unit={en.dataTablePage.units.voltage} />
            ),
            cell: ({ getValue }) => (
                <NumberCell>{formatTableNumber(getValue(), 4)}</NumberCell>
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
            total={total}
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