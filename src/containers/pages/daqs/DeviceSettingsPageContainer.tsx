import {observer} from "mobx-react-lite";
import * as z from "zod";
import {useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {toast} from "sonner";
import {useCallback, useEffect} from "react";
import { deviceFormSchema } from "@/features/daqqs/device-form.schema.ts";
import DeviceSettingsPage from "@/components/pages/daqs/DeviceSettingsPage.tsx";
import {useParams} from "react-router-dom";
import type {DeviceVariant} from "@/roots/routes.ts";
import {useNavigationHandler} from "@/roots/navigation-handler.ts";
import type {Device} from "@/models/device/device.ts";
import {en} from "@/text/en.ts";
import type {ExperimentStoreInterface} from "@/stores/experiment-store.ts";


export interface DeviceSettingsPageContainerProps {
    experimentStore: ExperimentStoreInterface
}


const DeviceSettingsPageContainer = observer((props: DeviceSettingsPageContainerProps) => {
    const { variant, deviceName, deviceId } = useParams();

    const { experimentStore } = props;

    const navigation = useNavigationHandler();

    const validVariant = (["inspect", "edit", "add"].includes(variant!) ? variant : "inspect") as DeviceVariant;

    const form = useForm<z.infer<typeof deviceFormSchema>>({
        resolver: zodResolver(deviceFormSchema),
        defaultValues: {
            name: "",
            logo: "cpu",
            resourceAddress: "",
            voltage_slot: "",
            voltage_channel: "",
        },
    });

    useEffect(() => {

        const load = async () => {
            if (validVariant !== "add" && deviceId) {
                const existingDevice = await experimentStore.getDevice(deviceId);

                form.reset({
                    name: existingDevice.name,
                    logo: existingDevice.logo,
                    resourceAddress: existingDevice.resource_address,
                    voltage_slot: existingDevice.voltage_slot || "",
                    voltage_channel: existingDevice.voltage_channel || "",
                    port: existingDevice.port || "",
                });
                return;
            }

            if (validVariant === "add") {
                form.reset({
                    name: "",
                    logo: "cpu",
                    resourceAddress: "",
                    voltage_slot: "",
                    voltage_channel: "",

                });
            }
        }

        load()

    }, [experimentStore, deviceId, validVariant, form]);

    const onSubmit = useCallback(async (data: z.infer<typeof deviceFormSchema>) => {
        const device: Device = {
            hash: "",
            name: data.name,
            logo: data.logo as Device["logo"],
            resource_address: data.resourceAddress,
            voltage_slot: data.voltage_slot,
            voltage_channel: data.voltage_channel,
            port: data.port
        };

        await experimentStore.addDevice(device)


        toast.success(en.toast.deviceAdd)

    }, [experimentStore, deviceId]);

    const onUpdate = useCallback(async (data: z.infer<typeof deviceFormSchema>) => {
        const device: Device = {
            hash: deviceId || "",
            name: data.name,
            logo: data.logo as Device["logo"],
            resource_address: data.resourceAddress,
            voltage_slot: data.voltage_slot,
            voltage_channel: data.voltage_channel,
            port: data.port
        };

        await experimentStore.updateDevice(device)


        toast.success(en.toast.deviceUpdate)

    }, [experimentStore, deviceId]);

    const handleDelete = useCallback(() => {
        if (deviceId) {
            experimentStore.deleteDevice(deviceId);
            toast.info(en.toast.deviceDelete);
            navigation.toDevice("add");
        }
    }, [experimentStore, deviceId, navigation]);

    const handleEditability = useCallback((variant?: DeviceVariant): boolean => {
        return variant == "inspect";

    }, [])

    const handleNavigateToDevice = useCallback(
        (variant: DeviceVariant) => navigation.toDevice(variant, deviceName, deviceId),
        [navigation, deviceName, deviceId]
    );


    const getUsbResources = useCallback(async () => await experimentStore.getUsbResources(),[experimentStore])

    return (
        <DeviceSettingsPage
            form={form}
            onSubmit={onSubmit}
            onUpdate={onUpdate}
            variant={validVariant}
            handleEditability={handleEditability}
            handleNavigateToDevice={handleNavigateToDevice}
            handleDelete={handleDelete}
            getUsbResources={getUsbResources}
        />
    );

});

export default DeviceSettingsPageContainer;