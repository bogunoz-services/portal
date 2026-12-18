import {createServiceClient} from "@/services/api/base-api-client.ts";
import {getRuntimeConfig} from "@/lib/runtime-config.ts";

export const experimentServiceApiClient = createServiceClient(() => getRuntimeConfig().experimentServiceUrl);
