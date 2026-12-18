import {useMemo} from "react";
import {useLocation, useNavigate} from "react-router-dom";
import {type DeviceVariant, paths, type Route} from "@/roots/routes.ts";

export interface NavigationHandler {
    toDashboard: () => void;
    toDataTable: () => void;
    toFittingsSettings: () => void;
    toFittingsDashboard: () => void;
    toDevice: (variant: DeviceVariant, deviceName?: string, deviceId?: string) => void;

    isActive: (...routes: Route[]) => boolean;
}

export const useNavigationHandler = (): NavigationHandler => {
    const navigate = useNavigate();
    const {pathname} = useLocation();

    return useMemo(() => ({
        toDashboard: () => navigate(paths.dashboard()),
        toDataTable: () => navigate(paths.dataTable()),
        toFittingsSettings: () => navigate(paths.fittingsSettings()),
        toFittingsDashboard: () => navigate(paths.fittingsDashboard()),
        toDevice: (variant, deviceName, deviceId) => navigate(paths.device(variant, deviceName, deviceId)),

        isActive: (...routes) => routes.some((route) => pathname.startsWith(`/${route}`)),
    }), [navigate, pathname]);
};
