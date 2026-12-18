import {useCallback, useEffect, useRef, useState} from "react";
import type {Device} from "@/models/device/device.ts";

interface UseDeviceListOptions {
    getDevices: () => Promise<Device[]>;
    // licznik zmian urządzeń w store (dodanie/edycja/usunięcie); zmiana = pobierz listę ponownie.
    // Komponent wołający hook musi być observerem, żeby odczyt w renderze był śledzony przez MobX
    getDevicesRevision: () => number;
    setSelectedDevice: (device: Device) => void;
}

// Lista urządzeń w sidebarze: pobiera ją przy montowaniu, po zmianie getDevices (logowanie)
// i po każdej zmianie urządzeń, zachowując wybrane urządzenie, jeśli nadal istnieje.
export const useDeviceList = ({getDevices, getDevicesRevision, setSelectedDevice}: UseDeviceListOptions) => {
    const revision = getDevicesRevision();
    const [devices, setDevices] = useState<Device[]>([]);
    const [activeDevice, setActiveDevice] = useState<Device | null>(null);
    const activeHashRef = useRef<string | null>(null);

    const selectDevice = useCallback((device: Device | null) => {
        activeHashRef.current = device?.hash ?? null;
        setActiveDevice(device);
        // null (pusta lista, wylogowanie) czyści też wybór w store, jak wcześniej
        setSelectedDevice(device as Device);
    }, [setSelectedDevice]);

    useEffect(() => {
        let cancelled = false;

        const load = async () => {
            const loaded = await getDevices();
            if (cancelled) {
                return;
            }
            setDevices(loaded);
            const current = loaded.find((device) => device.hash === activeHashRef.current);
            selectDevice(current ?? loaded[0] ?? null);
        };

        void load();
        return () => {
            cancelled = true;
        };
    }, [getDevices, revision, selectDevice]);

    return {devices, activeDevice, selectDevice};
};
