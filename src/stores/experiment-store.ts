import {auth} from "@/lib/firebase.ts";
import type {ExperimentMeasurements} from "@/models/experiment/experiment-measurement.ts";
import type {Device} from "@/models/device/device.ts";
import type {ExperimentConfiguration} from "@/models/experiment/experiment-configuration.ts";
import type {ExperimentStatus} from "@/models/experiment/experiment-status.ts";
import {action, makeObservable, observable} from "mobx";
import {notify} from "@/lib/notify.ts";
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
    // rośnie po każdym dodaniu/edycji/usunięciu urządzenia; zmiana = listę trzeba pobrać ponownie
    getDevicesRevision: () => number;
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
const MAX_MISSED_MEASUREMENTS = 3;   // tyle nieudanych odczytów z rzędu, zanim ostrzeżemy użytkownika

const NOTIFICATION_IDS = {
    deviceConnection: "device-connection",
    measurementStalled: "measurement-stalled",
};

class ExperimentStore implements ExperimentStoreInterface {

    _measurements: ExperimentMeasurements[] = [];
    _measurementStarted: boolean = false;

    _selectedDevice: Device | null = null;
    _connectionLost: boolean = false;
    _deviceStatus: boolean | null = false;
    _devicesRevision: number = 0;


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

            _devicesRevision: observable,
            _bumpDevicesRevision: action,

        });
    }


    _setMeasurements = (measurements: ExperimentMeasurements[]) => this._measurements = measurements;
    _setMeasurementStarted = (status: boolean) => this._measurementStarted = status
    _addMeasurement = (measurement: ExperimentMeasurements) => this._measurements.push(measurement);
    _setDevice = (device: Device) => this._selectedDevice = device;
    _setDeviceStatus = (status: boolean | null) => this._deviceStatus = status;
    _bumpDevicesRevision = () => this._devicesRevision++;

    startMeasurement = async () => {
        if (this._selectedDevice === null) {
            notify.warning(en.notifications.deviceNotSelected);
            return;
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

        try {
            await notify.promise(
                this._ensureStatus(experimentService.startMeasurement(configuration)),
                en.notifications.measurementStart,
            );
            this._setMeasurementStarted(true);
        } catch {
            // komunikat o błędzie pokazuje notify.promise
        }
    }

    stopMeasurement = async () => {
        try {
            await notify.promise(
                this._ensureStatus(experimentService.stopMeasurement()),
                en.notifications.measurementStop,
            );
            this._setMeasurementStarted(false);
            this._connectionLost = false;
            notify.dismiss(NOTIFICATION_IDS.measurementStalled);
            notify.dismiss(NOTIFICATION_IDS.deviceConnection);
        } catch {
            // komunikat o błędzie pokazuje notify.promise
        }
    }

    // serwis zwraca status=false zamiast błędu HTTP, więc zamieniamy go na odrzucony promise
    _ensureStatus = async (request: Promise<ExperimentStatus>) => {
        const result = await request;
        if (!result.status) {
            throw new Error(result.exception ?? "Experiment service returned status=false");
        }
        return result;
    }

    getHistoryMeasurements = async () => await experimentService.getMeasurementHistory()

    isMeasurementStarted = () => this._measurementStarted;

    getMeasurements = () => this._measurements;

    startPoolingMeasurement = () => {
        let stopped = false;
        let timer: ReturnType<typeof setTimeout>;
        let missed = 0;

        const tick = async () => {
            if (stopped) return;

            try {
                const measurement = await experimentService.getMeasurement();
                if (!stopped && measurement) {
                    this._addMeasurement(measurement);
                }
                if (missed >= MAX_MISSED_MEASUREMENTS) {
                    notify.success(en.notifications.measurementResumed, {id: NOTIFICATION_IDS.measurementStalled});
                }
                missed = 0;
            } catch (error) {
                missed += 1;
                if (!stopped && missed === MAX_MISSED_MEASUREMENTS) {
                    notify.warning(en.notifications.measurementStalled, {id: NOTIFICATION_IDS.measurementStalled});
                }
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
               // daqs-service wymaga tokenu; bez zalogowanego użytkownika nie odpytujemy (same 401)
               await auth.authStateReady();
               const status = auth.currentUser ? await experimentService.getDeviceStatus() : false;
               if (!stopped) {
                   this._updateDeviceStatus(status);
               }
           } catch {
               if (!stopped) {
                   this._updateDeviceStatus(false);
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

    // serwis rozłącza urządzenie po zatrzymaniu pomiaru, więc utrata połączenia
    // jest istotna tylko w trakcie pomiaru; powiadamiamy o zmianie stanu, a nie przy każdym odpytaniu
    _updateDeviceStatus = (status: boolean) => {
        const previous = this._deviceStatus;
        this._setDeviceStatus(status);

        if (previous === true && !status && this._measurementStarted) {
            this._connectionLost = true;
            notify.warning(en.notifications.deviceDisconnected, {id: NOTIFICATION_IDS.deviceConnection});
        }
        if (status && this._connectionLost) {
            this._connectionLost = false;
            notify.success(en.notifications.deviceReconnected, {id: NOTIFICATION_IDS.deviceConnection});
        }
    }

    getUsbResources = async () => {
        // przy dodawaniu pierwszego urządzenia nic nie jest jeszcze wybrane
        const configuration: DeviceConfiguration = {
            device_hash: this._selectedDevice?.hash ?? "",
            daq_resource_address: this._selectedDevice?.resource_address ?? "",
            thermo_resource_address: this._selectedDevice?.port ?? "",
            voltage_slot: this._selectedDevice?.voltage_slot ?? "",
            voltage_channel: this._selectedDevice?.voltage_channel ?? "",
        }
        return await experimentService.getResources(configuration)
    }



    setDevice = (device: Device) => this._setDevice(device);

    getDevice = async (deviceHash: string) => await  databaseService.getDevice(deviceHash);

    getAllDevices = async () => await databaseService.getAllDevices();

    getDevicesRevision = () => this._devicesRevision;

    addDevice = async (device: Device) => {
        const hash = await databaseService.addNewDevice(device);
        this._bumpDevicesRevision();
        return hash;
    };

    updateDevice = async (device: Device) => {
        const hash = await databaseService.updateDevice(device);
        this._bumpDevicesRevision();
        return hash;
    };

    deleteDevice = async (deviceHash: string) => {
        await databaseService.deleteDevice(deviceHash);
        this._bumpDevicesRevision();
    };

    listMeasurements = async (
        filters: MeasurementFilter[],
        pageIndex: number,
        pageSize: number
    ) => await databaseService.listMeasurements(filters, pageIndex, pageSize);
}

export const experimentStore = new ExperimentStore();