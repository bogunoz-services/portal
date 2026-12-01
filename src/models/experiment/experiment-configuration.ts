
export interface ExperimentConfiguration {
    // Device Configuration
    device_hash: string
    daq_resource_address: string
    thermo_resource_address: string
    voltage_slot: string
    voltage_channel: string

    // Device Connection
    calibration_coefficient?: number

    // Experiment loop
    record_interval_seconds: number,
    poll_interval_seconds: number,
    max_consecutive_errors: number,
}