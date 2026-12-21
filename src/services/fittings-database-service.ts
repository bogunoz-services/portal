import type {FittingsPage} from "@/models/fitting/fittings-page.ts";
import type {FittingWire} from "@/models/fitting/fitting-wire.ts";
import type {FittingDetails, FittingCurves} from "@/models/fitting/fitting-details.ts";
import type {FittingFilter} from "@/models/fitting/fitting-filter.ts";
import type {Sorting} from "@/models/filter/sorting.ts";
import type {FittingUser} from "@/models/fitting/fitting-user.ts";
import {ptrPlatformApiClient} from "@/services/api/ptr-platform-api-client.ts";
import {BaseResponseType} from "@/services/api/base-api-client.ts";


export interface FittingsDatabaseServiceInterface {
    listFittings: (filters: FittingFilter[], sorting: Sorting[], pageIndex: number, pageSize: number) => Promise<FittingsPage>;
    getFitting: (fittingHash: string) => Promise<FittingDetails>;
    getUsers: () => Promise<FittingUser[]>;
}

class FittingsDatabaseService implements FittingsDatabaseServiceInterface {
    private readonly client = ptrPlatformApiClient;

    private readonly fittingsUrl = "/api/v1/fittings";

    listFittings = async (filters: FittingFilter[], sorting: Sorting[], pageIndex: number, pageSize: number): Promise<FittingsPage> => {
        const page = await this.client<{
            items: FittingWire[];
            total: number;
            page_index: number;
            page_size: number;
        }>(
            `${this.fittingsUrl}/list-fittings`,
            {
                method: "POST",
                body: JSON.stringify({
                    filters,
                    sorting,
                    page_index: pageIndex,
                    page_size: pageSize,
                }),
                responseType: BaseResponseType.Json,
            }
        );

        return {
            total: page.total,
            items: page.items.map(item => ({
                ...item,
                created_at: new Date(item.created_at),
            })),
        };
    };

    getUsers = async (): Promise<FittingUser[]> => {
        return await this.client<FittingUser[]>(
            `${this.fittingsUrl}/get-users`,
            { method: "GET", responseType: BaseResponseType.Json }
        );
    };

    getFitting = async (fittingHash: string): Promise<FittingDetails> => {
        const fitting = await this.client<FittingWire & { amplitude: FittingCurves; phase: FittingCurves }>(
            `${this.fittingsUrl}/${encodeURIComponent(fittingHash)}`,
            {
                method: "GET",
                responseType: BaseResponseType.Json,
            }
        );

        return {
            ...fitting,
            created_at: new Date(fitting.created_at),
        };
    };
}

export const fittingsDatabaseService = new FittingsDatabaseService();
