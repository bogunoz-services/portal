import {auth} from "@/lib/firebase.ts";

export enum BaseResponseType {
    Json = "json",
    Text = "text",
    ArrayBuffer = "arrayBuffer",
    Blob = "blob",
}

export interface RequestOptions extends RequestInit {
    responseType?: BaseResponseType;
}

// Błąd HTTP z kodem i polem "detail" z odpowiedzi FastAPI (np. opis złego formatu pliku)
export class ApiError extends Error {
    constructor(
        readonly status: number,
        readonly statusText: string,
        readonly detail: string | null,
    ) {
        super(`API error: ${status} ${statusText}`);
    }
}

const readErrorDetail = async (response: Response): Promise<string | null> => {
    try {
        const body = await response.json();
        return typeof body?.detail === "string" ? body.detail : null;
    } catch {
        return null;
    }
};

// Token Firebase zalogowanego użytkownika. getIdToken() sam odświeża token po wygaśnięciu (1 h).
// authStateReady(): po odświeżeniu strony Firebase odtwarza sesję asynchronicznie; bez czekania
// pierwsze żądania wychodzą, zanim currentUser jest ustawiony, czyli bez tokenu (401)
const getAuthHeader = async (): Promise<Record<string, string>> => {
    await auth.authStateReady();
    const token = await auth.currentUser?.getIdToken();
    return token ? {Authorization: `Bearer ${token}`} : {};
};

// getBaseUrl wywoływane przy każdym żądaniu: adres pochodzi z konfiguracji uruchomieniowej
// (runtime-config.ts), ładowanej dopiero po starcie aplikacji
export const createServiceClient = (getBaseUrl: () => string) => {
    return async function sendRequest<T>(
        endpoint: string,
        options: RequestOptions = {}
    ): Promise<T> {
        const baseUrl = getBaseUrl();
        const { responseType = BaseResponseType.Json, ...requestOptions } = options;
        const isFormData = requestOptions.body instanceof FormData;

        const normalizedBase = baseUrl.replace(/\/+$/, "");
        const normalizedEndpoint = endpoint.replace(/^\/+/, "");

        const rawUrl = `${normalizedBase}/${normalizedEndpoint}`;

        let requestUrl: URL;

        try {
            requestUrl = new URL(rawUrl, window.location.origin);
        } catch (error) {
            console.error("Invalid API URL:", {
                baseUrl,
                endpoint,
                rawUrl,
                error,
            });
            throw error;
        }

        const config: RequestInit = {
            ...requestOptions,
            headers: {
                ...(!isFormData ? { "Content-Type": "application/json" } : {}),
                ...(await getAuthHeader()),
                ...(requestOptions.headers || {}),
            },
        };

        console.log("API REQUEST:", {
            url: requestUrl.href,
            method: config.method ?? "GET",
        });

        try {
            const response = await fetch(requestUrl.href, config);

            if (!response.ok) {
                throw new ApiError(response.status, response.statusText, await readErrorDetail(response));
            }

            switch (responseType) {
                case BaseResponseType.ArrayBuffer:
                    return (await response.arrayBuffer()) as T;
                case BaseResponseType.Blob:
                    return (await response.blob()) as T;
                case BaseResponseType.Text:
                    return (await response.text()) as T;
                case BaseResponseType.Json:
                default:
                    return (await response.json()) as T;
            }
        } catch (error) {
            console.error("API fetch error:", error);
            throw error;
        }
    };
};
