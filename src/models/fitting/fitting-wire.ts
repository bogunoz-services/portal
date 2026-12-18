import type {Fitting} from "@/models/fitting/fitting.ts";


export interface FittingWire extends Omit<Fitting, "created_at"> {
    created_at: string;
}
