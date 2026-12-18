import {createBrowserRouter} from "react-router-dom";
import SidebarContainer from "@/containers/SidebarContainer.tsx";
import {en} from "@/text/en.ts";
import DeviceSettingsPageContainer from "@/containers/pages/daqs/DeviceSettingsPageContainer.tsx";
import DataTablePageContainer from "@/containers/pages/daqs/DataTablePageContainer.tsx";
import DashboardPageContainer from "@/containers/pages/daqs/DashboardPageContainer.tsx";
import FittingsSettingsPageContainer from "@/containers/pages/fittings/FittingsSettingsPageContainer.tsx";
import FittingsDashboardPageContainer from "@/containers/pages/fittings/FittingsDashboardPageContainer.tsx";
import {authStore} from "@/stores/auth-store.ts";
import {experimentStore} from "@/stores/experiment-store.ts";
import {fittingsStore} from "@/stores/fittings-store.ts";
import {roots} from "@/roots/routes.ts";
import {notificationStore} from "@/stores/notification-store.ts";
import {updateStore} from "@/stores/update-store.ts";


export const router = createBrowserRouter([
    {
        path: "/",
        element: <SidebarContainer
            experimentStore={experimentStore}
            authStore={authStore}
            notificationStore={notificationStore}
            updateStore={updateStore}
        />,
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
                element: <FittingsSettingsPageContainer fittingsStore={fittingsStore} />,
                handle: {crumb: () => en.crumbs.fittingsSettings},
            },
            {
                path: `${roots.fittingsDashboard}`,
                element: <FittingsDashboardPageContainer fittingsStore={fittingsStore} />,
                handle: {crumb: () => en.crumbs.fittingsDashboard},
            }
        ],
    },
]);