import type {FittingResults} from "@/models/fitting/fitting-results.ts";

// Odpowiedź ptr-service po dopasowaniu; hash identyfikuje zapisany wynik w ptr-platform-service
export interface FittingRun {
    hash: string;
    results: FittingResults;
}
