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
import type {NotificationStoreInterface} from "@/stores/notification-store.ts";
import {updateStore, type UpdateStoreInterface} from "@/stores/update-store.ts";
import {useForm} from "react-hook-form";
import * as z from "zod";
import {zodResolver} from "@hookform/resolvers/zod";
import {type LoginFormInput, loginFormSchema} from "@/features/auth/login-form-schema.ts";
import type {LoginFormMode} from "@/components/layout/auth/LoginForm.tsx";


const loginDefaultValues: LoginFormInput = {
    email: "",
    password: "",
}

interface SidebarContainerProps {
    experimentStore: ExperimentStoreInterface;
    authStore: AuthStateInterface;
    notificationStore: NotificationStoreInterface;
    updateStore: UpdateStoreInterface;
}

const SidebarContainer = observer((props: SidebarContainerProps) => {
    const { experimentStore, authStore } = props;
    const navigation = useNavigationHandler();

    useEffect(() => experimentStore.startPoolingDeviceStatus(), [experimentStore]);

    // uid w zależnościach: nowa referencja po zalogowaniu/wylogowaniu, więc DeviceSwitcher
    // pobiera listę ponownie (po zmianach urządzeń odświeża ją rewizja, use-device-list.ts).
    // Bez zalogowanego użytkownika API i tak odpowie 401
    const userUid = authStore.getUser()?.uid;
    const getDevices = React.useCallback(async (): Promise<Device[]>  => {
        if (!userUid) {
            return [];
        }
        return await experimentStore.getAllDevices();
    }, [experimentStore, userUid]);

    // tutaj, a nie na dashboardzie: przejście na inną stronę nie może zostawić luki na wykresie
    const isMeasurementStarted = experimentStore.isMeasurementStarted();
    useEffect(() => {
        if (isMeasurementStarted) {
            return experimentStore.startPoolingMeasurement();
        }
    }, [experimentStore, isMeasurementStarted]);

    // żądania wymagają tokenu, więc dopiero po zalogowaniu
    useEffect(() => {
        if (userUid) {
            void experimentStore.restoreMeasurement();
        }
    }, [experimentStore, userUid]);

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

    const loginForm = useForm<LoginFormInput, unknown, z.infer<typeof loginFormSchema>>({
        resolver: zodResolver(loginFormSchema),
        defaultValues: loginDefaultValues,
    });

    const handleProviderLogin = useCallback(
        async (name: ProviderName) => await authStore.loginWithProvider(name),
        [authStore]
    );

    const handleEmailLogin = useCallback(async (data: z.infer<typeof loginFormSchema>, mode: LoginFormMode) => {
        const loggedIn = mode === "register"
            ? await authStore.registerWithEmailAndPassword(data.email, data.password)
            : await authStore.loginWithEmailAndPassword(data.email, data.password);

        // po błędzie zostaje e-mail, hasło trzeba wpisać ponownie
        if (!loggedIn) {
            loginForm.resetField("password");
        }
        return loggedIn;
    }, [authStore, loginForm]);

    // tylko aplikacja desktopowa; w przeglądarce start() nic nie robi
    useEffect(() => updateStore.start(), []);

    const handleLogout = useCallback(async () => await authStore.logout(), [authStore]);

    return (
        <Sidebar
            setSelectedDevice={setSelectedDevice}
            getDevices={getDevices}
            getDevicesRevision={experimentStore.getDevicesRevision}
            deleteDevice={deleteDevice}
            navigation={navigation}
            getDeviceConnectionStatus={experimentStore.getDeviceStatus}
            handleOnStart={handleOnStart}
            handleOnStop={handleOnStop}
            showDQQSControlPanel={showDQQSControlPanel}
            isMeasurementStarted={experimentStore.isMeasurementStarted}
            getMeasurementStartedAt={experimentStore.getMeasurementStartedAt}
            getUser={authStore.getUser}
            isUserLoggedIn={authStore.isUserLoggedIn}
            loginForm={loginForm}
            onProviderLogin={handleProviderLogin}
            onEmailLogin={handleEmailLogin}
            onLogout={handleLogout}
            notificationStore={props.notificationStore}
            updateStore={props.updateStore}
        />
    );
});

export default SidebarContainer;