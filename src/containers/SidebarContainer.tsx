import {observer} from "mobx-react-lite";
import Sidebar from "@/components/layout/sidebar/Sidebar.tsx";
import type {Device} from "@/models/device/device.ts";
import * as React from "react";
import {useCallback, useEffect} from "react";
import {roots} from "@/roots/routes.ts";
import {useNavigationHandler} from "@/roots/navigation-handler.ts";
import {notify} from "@/lib/notify.ts";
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
    const navigation = useNavigationHandler();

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
            notify.success(en.notifications.deviceDelete.success);
        } catch {
            notify.error(en.notifications.deviceDelete.error);
        }
    }, [experimentStore]);


    const handleOnStart = useCallback(async () => await experimentStore.startMeasurement(), [experimentStore]);

    const handleOnStop = useCallback(async () => await experimentStore.stopMeasurement(), [experimentStore])


    const showDQQSControlPanel = useCallback(
        () => navigation.isActive(roots.dashboard, roots.dataTable),
        [navigation]
    );

    const handleLogin = useCallback(async (name: ProviderName) => {
        const result = await authStore.loginWithProvider(name);
    }, [])

    return (
        <Sidebar
            setSelectedDevice={setSelectedDevice}
            getDevices={getDevices}
            deleteDevice={deleteDevice}
            navigation={navigation}
            getDeviceConnectionStatus={experimentStore.getDeviceStatus}
            handleOnStart={handleOnStart}
            handleOnStop={handleOnStop}
            showDQQSControlPanel={showDQQSControlPanel}
            isMeasurementStarted={experimentStore.isMeasurementStarted}
        />
    );
});

export default SidebarContainer;