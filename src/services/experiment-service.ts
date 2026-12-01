import type {ExperimentConfiguration} from "@/models/experiment/experiment-configuration.ts";
import type {ExperimentMeasurements} from "@/models/experiment/experiment-measurement.ts";
import type {ExperimentStatus} from "@/models/experiment/experiment-status.ts";
import {experimentServiceApiClient} from "@/services/api/experiment-service-api-client.ts";
import type {DeviceConfiguration} from "@/models/experiment/device-configuration.ts";

export interface ExperimentServiceInterface {
    startMeasurement: (payload: ExperimentConfiguration) => Promise<ExperimentStatus>;
    stopMeasurement: () => Promise<ExperimentStatus>;
    getMeasurement: () => Promise<ExperimentMeasurements>;
    getMeasurementHistory: () => Promise<ExperimentMeasurements[]>;
    getDeviceStatus: () => Promise<boolean>;
    getResources: (payload: DeviceConfiguration) => Promise<string[]>;
}

class ExperimentService implements ExperimentServiceInterface {
    private readonly client = experimentServiceApiClient;

    private readonly daqsUrl = "/api/v1/daqs";

    startMeasurement = (payload: ExperimentConfiguration): Promise<ExperimentStatus> =>
        this.client<ExperimentStatus>(`${this.daqsUrl}/start-measurement`, {
            method: "POST",
            body: JSON.stringify(payload),
        });

    stopMeasurement = (): Promise<ExperimentStatus> =>
        this.client<ExperimentStatus>(`${this.daqsUrl}/stop-measurement`, {
            method: "POST",
        });

    getMeasurement = (): Promise<ExperimentMeasurements> =>
        this.client<ExperimentMeasurements>(`${this.daqsUrl}/measurement`);

    getMeasurementHistory = (): Promise<ExperimentMeasurements[]> =>
        this.client<ExperimentMeasurements[]>(`${this.daqsUrl}/measurement-history`);

    getDeviceStatus = (): Promise<boolean> =>
        this.client<boolean>(`${this.daqsUrl}/device-status`);

    getResources = (payload: DeviceConfiguration): Promise<string[]> =>
        this.client<string[]>(`${this.daqsUrl}/resources`, {
            method: "POST",
            body: JSON.stringify(payload),
        });
}

export const experimentService = new ExperimentService();