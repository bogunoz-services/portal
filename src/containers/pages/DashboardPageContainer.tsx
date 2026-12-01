import {observer} from "mobx-react-lite";
import DashboardPage from "@/components/pages/DashboardPage.tsx";
import type {ExperimentStoreInterface} from "@/stores/experiment-store.ts";
import {useEffect, useState} from "react";
import type {ExperimentMeasurements} from "@/models/experiment/experiment-measurement.ts";


interface DashboardPageContainerProps {
    experimentStore: ExperimentStoreInterface;
}

const DashboardPageContainer = observer((props: DashboardPageContainerProps) => {
    const {experimentStore} = props;

    const isStarted = experimentStore.isMeasurementStarted();

    useEffect(() => {
        if (!isStarted) return;

        return experimentStore.startPoolingMeasurement();
    }, [experimentStore, isStarted]);

    const measurements = experimentStore.getMeasurements();
    const last = measurements.at(-1);

    return (
        <DashboardPage
            t1_v={{
                value: last?.ref_voltage_e ?? null,
                isStable: last?.stability_e ?? false,
                data: measurements.map(m => m.ref_voltage_e),
            }}
            t2_v={{
                value: last?.ref_voltage_w ?? null,
                isStable: last?.stability_w ?? false,
                data: measurements.map(m => m.ref_voltage_w),
            }}
            t1_t={{
                value: last?.temperature_e ?? null,
                isStable: last?.stability_e ?? false,
                data: measurements.map(m => m.temperature_e),
            }}
            t2_t={{
                value: last?.temperature_w ?? null,
                isStable: last?.stability_w ?? false,
                data: measurements.map(m => m.temperature_w),
            }}
            voltage={{
                value: last?.voltage ?? null,
                isStable: (last?.stability_e && last?.stability_w) ?? false,
                data: measurements.map(m => m.voltage),
            }}
        />
    )
});

export default DashboardPageContainer;