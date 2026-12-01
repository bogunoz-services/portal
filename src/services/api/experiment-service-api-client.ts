import {createServiceClient} from "@/services/api/base-api-client.ts";

const getAPIUrl = () => {
    if (import.meta.env.VITE_ES_API_URL) {
        return import.meta.env.VITE_ES_API_URL;
    }
    return "";
};

export const experimentServiceApiClient = createServiceClient(getAPIUrl())