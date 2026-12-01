
export interface ExperimentMeasurements {
    time: Date
    voltage: number

    temperature_e: number
    ref_voltage_e: number
    stability_e: boolean

    temperature_w: number
    ref_voltage_w: number
    stability_w: boolean
}