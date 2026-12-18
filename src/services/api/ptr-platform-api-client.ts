import {createServiceClient} from "@/services/api/base-api-client.ts";

const getAPIUrl = () => {
    if (import.meta.env.VITE_PTR_PLATFORM_API_URL) {
        return import.meta.env.VITE_PTR_PLATFORM_API_URL;
    }
    return "";
};

export const ptrPlatformApiClient = createServiceClient(getAPIUrl())