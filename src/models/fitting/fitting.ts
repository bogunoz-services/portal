import type {FittingUser} from "@/models/fitting/fitting-user.ts";
import type {FittingResults} from "@/models/fitting/fitting-results.ts";

export interface Fitting {
    hash: string;
    sample_name: string;
    created_at: Date;
    user: FittingUser;
    results: FittingResults;
}
