import {observer} from "mobx-react-lite";
import Sidebar from "@/components/layout/sidebar/Sidebar.tsx";
import type {Device} from "@/models/device/device.ts";
import * as React from "react";
import {useLocation, useNavigate} from "react-router-dom";
import {useCallback, useEffect} from "react";
import {roots} from "@/roots/root.tsx";
import {toast} from "sonner";
import {en} from "@/text/en.ts";
import type {ProviderName} from "@/lib/firebase.ts";
import type {AuthStateInterface} from "@/stores/auth-store.ts";
import type {ExperimentStoreInterface} from "@/stores/experiment-store.ts";


interface SidebarContainerProps {
    experimentStore: ExperimentStoreInterface;
    authStore: AuthStateInterface;
}

const SidebarContainer = observer((props: SidebarContainerProps) => {
    const { experimentStore, authStore } = props;
    const location = useLocation();

    const navigate = useNavigate();

    useEffect(() => experimentStore.startPoolingDeviceStatus(), [experimentStore]);

    const getDevices = React.useCallback(async (): Promise<Device[]>  => {
        const stored =  await experimentStore.getAllDevices()

        return stored;
    }, [experimentStore]);

    const setSelectedDevice = useCallback((device: Device) => {
        experimentStore.setDevice(device);
    }, [experimentStore]);

    const deleteDevice = useCallback(async (hash: string) => {
        try {
            await experimentStore.deleteDevice(hash);
        } catch {
            toast.error(en.toast.deviceDeleteFailed);
        }
    }, [experimentStore]);


    const handleNavigateToDevice = useCallback((variant: "inspect" | "edit" | "add", deviceName?: string, deviceId?: string) => {
        if (variant === "add") {
            navigate(`/${roots.device}/${variant}`);
        } else {
            navigate(`/${roots.device}/${variant}/${deviceName}/${deviceId}`);
        }
    }, [navigate]);

    const handleNavigateToDashboard = useCallback(() => navigate(`/${roots.dashboard}`),[navigate]);

    const handleNavigateToDataTable = useCallback(() => navigate(`/${roots.dataTable}`),[navigate]);

    const handleNavigateToFittingsSettings = useCallback(() => navigate(`/${roots.fittingsSettings}`),[navigate]);

    const handleNavigateToFittingsDashboard = useCallback(() => navigate(`/${roots.fittingsDashboard}`),[navigate]);

    const handleOnStart = useCallback(async () => await experimentStore.startMeasurement(), [experimentStore]);

    const handleOnStop = useCallback(async () => await experimentStore.stopMeasurement(), [experimentStore])


    const showDQQSControlPanel = useCallback(() => {
        const path = location.pathname;
        return path.includes(`/${roots.dashboard}`) || path.includes(`/${roots.dataTable}`);
    }, [location.pathname]);

    const handleLogin = useCallback(async (name: ProviderName) => {
        const result = await authStore.login(name);
    }, [])

    return (
        <Sidebar
            setSelectedDevice={setSelectedDevice}
            getDevices={getDevices}
            deleteDevice={deleteDevice}
            handleNavigateToDevice={handleNavigateToDevice}
            handleNavigateToDashboard={handleNavigateToDashboard}
            handleNavigateToDataTable={handleNavigateToDataTable}
            handleNavigateToFittingsSettings={handleNavigateToFittingsSettings}
            handleNavigateToFittingsDashboard={handleNavigateToFittingsDashboard}
            getDeviceConnectionStatus={experimentStore.getDeviceStatus}
            handleOnStart={handleOnStart}
            handleOnStop={handleOnStop}
            showDQQSControlPanel={showDQQSControlPanel}
        />
    );
});

export default SidebarContainer;