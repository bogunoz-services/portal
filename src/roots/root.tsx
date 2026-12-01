import {createBrowserRouter} from "react-router-dom";
import SidebarContainer from "@/containers/SidebarContainer.tsx";
import {en} from "@/text/en.ts";
import DeviceSettingsPageContainer from "@/containers/pages/DeviceSettingsPageContainer.tsx";
import DataTablePageContainer from "@/containers/pages/DataTablePageContainer.tsx";
import DashboardPageContainer from "@/containers/pages/DashboardPageContainer.tsx";
import FittingsSettingsPageContainer from "@/containers/pages/FittingsSettingsPageContainer.tsx";
import FittingsDashboardPageContainer from "@/containers/pages/FittingsDashboardPageContainer.tsx";
import LoginDialog from "@/components/layout/sidebar/LoginDialog.tsx";
import {authStore} from "@/stores/auth-store.ts";
import {experimentStore} from "@/stores/experiment-store.ts";

export const roots = {
    dashboard: "dashboard",
    device: "device",
    dataTable: "data",
    fittingsSettings: "fittings-settings",
    fittingsDashboard: "fittings-dashboard",
}

export const router = createBrowserRouter([
    {
        path: "/",
        element: <SidebarContainer experimentStore={experimentStore} authStore={authStore}/>,
        handle: { crumb: () => en.crumbs.root },
        children: [
            {
                index: true,
                path: `${roots.dashboard}`,
                element: <DashboardPageContainer experimentStore={experimentStore} />,
                handle: { crumb: () => en.crumbs.dashboardPage },
            },
            {
                path: `${roots.device}/:variant/:deviceName?/:deviceId?`,
                element: <DeviceSettingsPageContainer experimentStore={experimentStore} />,
                handle: {
                    crumb: (data) => {
                        const { variant, deviceName, deviceId } = data.params;

                        if (deviceName) {
                            return `${deviceName}`;
                        }
                        return `${en.crumbs.settingsPage}`;
                    }
                },
            },
            {
                path: `${roots.dataTable}`,
                element: <DataTablePageContainer experimentStore={experimentStore} />,
                handle: {crumb: () => en.crumbs.dataTablePage},
            },
            {
                path: `${roots.fittingsSettings}`,
                element: <FittingsSettingsPageContainer/>,
                handle: {crumb: () => en.crumbs.fittingsSettings},
            },
            {
                path: `${roots.fittingsDashboard}`,
                element: <FittingsDashboardPageContainer/>,
                handle: {crumb: () => en.crumbs.fittingsDashboard},
            }
        ],
    },
]);