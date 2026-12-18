export const roots = {
    dashboard: "dashboard",
    device: "device",
    dataTable: "data",
    fittingsSettings: "fittings-settings",
    fittingsDashboard: "fittings-dashboard",
} as const;

export type Route = typeof roots[keyof typeof roots];

export type DeviceVariant = "inspect" | "edit" | "add";

export const paths = {
    dashboard: () => `/${roots.dashboard}`,
    dataTable: () => `/${roots.dataTable}`,
    fittingsSettings: () => `/${roots.fittingsSettings}`,
    fittingsDashboard: () => `/${roots.fittingsDashboard}`,
    device: (variant: DeviceVariant, deviceName?: string, deviceId?: string) =>
        variant === "add"
            ? `/${roots.device}/${variant}`
            : `/${roots.device}/${variant}/${deviceName}/${deviceId}`,
};
