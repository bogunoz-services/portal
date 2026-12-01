import type {Measurement} from "@/models/measurement/measurement.ts";


export interface MeasurementWire extends Omit<Measurement, "time"> {
    time: string;
}