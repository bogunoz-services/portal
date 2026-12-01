import type {ExperimentMeasurements} from "@/models/experiment/experiment-measurement.ts";
import type {Device} from "@/models/device/device.ts";
import type {ExperimentConfiguration} from "@/models/experiment/experiment-configuration.ts";
import {action, makeObservable, observable} from "mobx";
import {toast} from "sonner";
import {en} from "@/text/en.ts";
import {experimentService} from "@/services/experiment-service.ts";
import type {MeasurementFilter} from "@/models/measurement/measurement-filter.ts";
import type {MeasurementsPage} from "@/models/measurement/measurements-page.ts";
import {databaseService} from "@/services/database-service.ts";
import type {DeviceConfiguration} from "@/models/experiment/device-configuration.ts";

export interface ExperimentStoreInterface {
    startMeasurement: () => Promise<void>
    stopMeasurement: () => Promise<void>
    isMeasurementStarted: () => boolean
    getMeasurements: ()=> ExperimentMeasurements[]
    getHistoryMeasurements: () => Promise<ExperimentMeasurements[]>
    startPoolingMeasurement: () => () => void
    getDeviceStatus: () => boolean | null
    startPoolingDeviceStatus: () => () => void
    getUsbResources: () => Promise<string[]>

    setDevice: (device: Device) => void
    getDevice: (deviceHash: string) => Promise<Device>;
    getAllDevices: () => Promise<Device[]>;
    addDevice: (device: Device) => Promise<string>;
    updateDevice: (device: Device) => Promise<string>;
    deleteDevice: (deviceHash: string) => void;
    listMeasurements: (
        filters: MeasurementFilter[],
        pageIndex: number,
        pageSize: number,
    ) => Promise<MeasurementsPage>;
}

const POLL_INTERVAL_MS_MEASUREMENT = 1_000;
const POLL_INTERVAL_MS_DEVICES = 5_000;

class ExperimentStore implements ExperimentStoreInterface {

    _measurements: ExperimentMeasurements[] = [];
    _measurementStarted: boolean = false;

    _selectedDevice: Device | null = null;
    _deviceStatus: boolean | null = false;


    constructor() {
        makeObservable(this, {

            _measurements: observable,
            _measurementStarted: observable,
            _setMeasurementStarted: action,
            _setMeasurements: action,
            _addMeasurement: action,

            _selectedDevice: observable,
            _deviceStatus: observable,
            _setDeviceStatus: action,

        });
    }


    _setMeasurements = (measurements: ExperimentMeasurements[]) => this._measurements = measurements;
    _setMeasurementStarted = (status: boolean) => this._measurementStarted = status
    _addMeasurement = (measurement: ExperimentMeasurements) => this._measurements.push(measurement);
    _setDevice = (device: Device) => this._selectedDevice = device;
    _setDeviceStatus = (status: boolean | null) => this._deviceStatus = status;

    startMeasurement = async () => {
        if (this._selectedDevice === null) {
            toast.info(en.toast.deviceNotSelected);
        }

        const configuration: ExperimentConfiguration = {
            device_hash: this._selectedDevice!.hash,
            daq_resource_address: this._selectedDevice!.resource_address,
            thermo_resource_address: this._selectedDevice!.port,
            voltage_slot: this._selectedDevice!.voltage_slot,
            voltage_channel: this._selectedDevice!.voltage_channel,

            calibration_coefficient: 53.627573,

            record_interval_seconds: (POLL_INTERVAL_MS_MEASUREMENT / 1000) * 10, // Częstotliwośc zapisu pomiaru do bazy danych
            poll_interval_seconds: (POLL_INTERVAL_MS_MEASUREMENT / 1000), // Częstotliwość zbierania pomiarów
            max_consecutive_errors: 5
        }

        const result = await experimentService.startMeasurement(configuration);
        if (!result.status) {
            toast.error(en.toast.startError);
        } else {
            toast.info(en.toast.startOk);
            this._setMeasurementStarted(true);
        }
    }

    stopMeasurement = async () => {
        const result = await experimentService.stopMeasurement();

        if (!result.status) {
            toast.error(en.toast.stopError);
        } else {
            toast.info(en.toast.stopOk);
            this._setMeasurementStarted(false);
        }
    }

    getHistoryMeasurements = async () => await experimentService.getMeasurementHistory()

    isMeasurementStarted = () => this._measurementStarted;

    getMeasurements = () => this._measurements;

    startPoolingMeasurement = () => {
        let stopped = false;
        let timer: ReturnType<typeof setTimeout>;

        const tick = async () => {
            if (stopped) return;

            try {
                const measurement = await experimentService.getMeasurement();
                if (!stopped && measurement) {
                    this._addMeasurement(measurement);
                }
            } catch (error) {
            }

            if (!stopped) {
                timer = setTimeout(tick, POLL_INTERVAL_MS_MEASUREMENT);
            }
        };

        const init = async () => {
            try {
                const history = await this.getHistoryMeasurements();
                if (!stopped) {
                    this._setMeasurements(history);   // zastępuje, nie dokleja
                }
            } catch (error) {
            }

            if (!stopped) {
                timer = setTimeout(tick, POLL_INTERVAL_MS_MEASUREMENT);
            }
        };

        void init();

        return () => {
            stopped = true;
            clearTimeout(timer);
        };
    };

    getDeviceStatus = () => {
        return this._deviceStatus;
    }

    startPoolingDeviceStatus = () => {
        let stopped = false;
        let timer: ReturnType<typeof setTimeout>;

        this._setDeviceStatus(null);

        const tick = async () => {
            if (stopped) {
                return;
            }

           try {
               const status = await experimentService.getDeviceStatus()
               if (!stopped) {
                   this._setDeviceStatus(status);
               }
           } catch {
               if (!stopped) {
                   this._setDeviceStatus(false);
               }
           }

            if (!stopped) {
                timer = setTimeout(tick, POLL_INTERVAL_MS_DEVICES);
            }
        }

        tick();

        return () => {
            stopped = true;
            clearTimeout(timer);
        };
    }

    getUsbResources = async () => {
        const configuration: DeviceConfiguration = {
            device_hash: this._selectedDevice!.hash,
            daq_resource_address: this._selectedDevice!.resource_address,
            thermo_resource_address: this._selectedDevice!.port,
            voltage_slot: this._selectedDevice!.voltage_slot,
            voltage_channel: this._selectedDevice!.voltage_channel,
        }
        return await experimentService.getResources(configuration)
    }



    setDevice = (device: Device) => this._setDevice(device);

    getDevice = async (deviceHash: string) => await  databaseService.getDevice(deviceHash);

    getAllDevices = async () => await databaseService.getAllDevices();

    addDevice = async (device: Device) => await databaseService.addNewDevice(device);

    updateDevice = async (device: Device) => await databaseService.updateDevice(device);

    deleteDevice = async (deviceHash: string) => await databaseService.deleteDevice(deviceHash);

    listMeasurements = async (
        filters: MeasurementFilter[],
        pageIndex: number,
        pageSize: number
    ) => await databaseService.listMeasurements(filters, pageIndex, pageSize);
}

export const experimentStore = new ExperimentStore();