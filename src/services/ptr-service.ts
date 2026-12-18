import type {FittingConfiguration} from "@/models/fitting/fitting-configuration.ts";
import type {FittingRun} from "@/models/fitting/fitting-run.ts";
import {ptrServiceApiClient} from "@/services/api/ptr-service-api-client.ts";
import {BaseResponseType} from "@/services/api/base-api-client.ts";

export interface PtrServiceInterface {
    runFitting: (configuration: FittingConfiguration, dataFile: File, idToken: string) => Promise<FittingRun>;
}

class PtrService implements PtrServiceInterface {
    private readonly client = ptrServiceApiClient;

    private readonly ptrUrl = "/api/v1/ptr";

    // multipart/form-data: plik nie może przyjść w JSON. Pola puste (undefined) pomijamy,
    // wtedy ptr-service użyje swoich wartości domyślnych
    runFitting = async (configuration: FittingConfiguration, dataFile: File, idToken: string): Promise<FittingRun> => {
        const body = new FormData();
        Object.entries(configuration).forEach(([key, value]) => {
            if (value !== undefined && value !== null) {
                body.append(key, String(value));
            }
        });
        body.append("file", dataFile, dataFile.name);

        return await this.client<FittingRun>(
            `${this.ptrUrl}/ptr-fitting`,
            {
                method: "POST",
                body,
                headers: {Authorization: `Bearer ${idToken}`},
                responseType: BaseResponseType.Json,
            }
        );
    };
}

export const ptrService = new PtrService();
