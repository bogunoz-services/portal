import {observer} from "mobx-react-lite";
import type {Device, LogoKey} from "@/models/device/device.ts";
import * as React from "react";
import {SidebarMenuButton} from "@/components/ui/sidebar.tsx";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuShortcut,
    DropdownMenuTrigger
} from "@/components/ui/dropdown-menu.tsx";
import {ChevronsUpDown, GalleryVerticalEnd, Plus, TrashIcon} from "lucide-react";
import {en} from "@/text/en.ts";
import {
    ContextMenu,
    ContextMenuContent,
    ContextMenuGroup,
    ContextMenuItem,
    ContextMenuSeparator,
    ContextMenuShortcut,
    ContextMenuTrigger
} from "@/components/ui/context-menu.tsx";
import { Button } from "@/components/ui/button";
import {LogoMap} from "@/models/device/logo-map.ts";
import {useEffect} from "react";
import type {DeviceVariant} from "@/roots/routes.ts";
import {cn} from "cn";



interface DeviceSwitcherProps {
    setSelectedDevice: (device: Device) => void
    getDevices: () => Promise<Device[]>;
    deleteDevice: (hash: string) => Promise<void>;
    getDeviceConnectionStatus: () => boolean | null;
    handleNavigateToDevice: (variant: DeviceVariant, deviceName?: string, hash?: string) => void
}

const DeviceSwitcher = observer((props: DeviceSwitcherProps) => {
    const {getDevices, deleteDevice, getDeviceConnectionStatus, handleNavigateToDevice, setSelectedDevice} = props;

    const [devices, setDevices] = React.useState<Device[]>([]);
    const [activeDevice, setActiveDevice] = React.useState<Device>(
        devices[0]
    );
    const [reloadKey, setReloadKey] = React.useState(0);

    const handleSetSelectedDevice = (device: Device) => {
        setSelectedDevice(device);
        setActiveDevice(device);
    }

    useEffect(() => {
        let cancelled = false;

        const load = async () => {
            const loaded = await getDevices();
            if (cancelled) return;

            setDevices(loaded);
            handleSetSelectedDevice(loaded[0] ?? null);

        };

        void load();

        return () => { cancelled = true; };
    }, [getDevices, reloadKey]);

    const handleDeleteDevice = async (hash: string) => {
        await deleteDevice(hash);
        setReloadKey((key) => key + 1);
    };



    return (
        <DropdownMenu>
            <MenuTrigger
                device={activeDevice}
                getDeviceConnectionStatus={getDeviceConnectionStatus}
            />
            <MenuContent
                devices={devices}
                setSelectedDevice={handleSetSelectedDevice}
                deleteDevice={handleDeleteDevice}
                handleNavigateToDevice={handleNavigateToDevice}
            />
        </DropdownMenu>
    );
});


// ten sam rozmiar co pozostałe przyciski w sekcji DAQS, status połączenia pokazuje dioda
const MenuTrigger = observer((
    props: {
        device: Device | null;
        getDeviceConnectionStatus: () => boolean | null;
    }
) => {
    const {device, getDeviceConnectionStatus} = props;
    const status = getDeviceConnectionStatus();

    const IconComponent = LogoMap[device?.logo as LogoKey] || GalleryVerticalEnd;

    return (
        <DropdownMenuTrigger asChild>
            <SidebarMenuButton
                className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                title={connectionLabel(status)}
            >
                <IconComponent />
                <span className={cn("truncate", status === null && "shimmer")}>
                    {device?.name ?? en.deviceSwitcher.noDevice}
                </span>
                <span className="ml-auto flex items-center gap-2">
                    <ConnectionLed status={status} />
                    <ChevronsUpDown className="size-3.5 text-muted-foreground" />
                </span>
            </SidebarMenuButton>
        </DropdownMenuTrigger>
    )
});


const connectionLabel = (status: boolean | null) => {
    if (status === null) {
        return en.deviceSwitcher.status.connecting;
    }
    return status ? en.deviceSwitcher.status.connected : en.deviceSwitcher.status.disconnected;
};

// dioda jak w ControlPanel (Start/Stop): zielona z pulsem = połączone, czerwona = brak, szara = łączenie
const ConnectionLed = observer((props: { status: boolean | null }) => {
    const {status} = props;

    return (
        <span className="relative flex size-2" role="status" aria-label={connectionLabel(status)}>
            {status === true && (
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-40" />
            )}
            <span
                className={cn(
                    "relative inline-flex size-2 rounded-full",
                    status === true && "bg-success",
                    status === false && "bg-destructive",
                    status === null && "animate-pulse bg-muted-foreground/50",
                )}
            />
        </span>
    );
});


const MenuContent = observer((
    props: {
        devices: Device[],
        setSelectedDevice: (device: Device) => void
        deleteDevice: (hash: string) => void;
        handleNavigateToDevice: (variant: DeviceVariant, deviceName?: string, hash?: string) => void
    }
) => {

    const {devices, setSelectedDevice, deleteDevice, handleNavigateToDevice} = props;

    return (
        <DropdownMenuContent
            className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
            align="start"
            sideOffset={4}
        >
            <DropdownMenuLabel className="text-xs text-muted-foreground">
                {en.deviceSwitcher.menuContentLabel}
            </DropdownMenuLabel>
            {devices.map((device, index) => (
                <ContextMenu key={index}>
                    <ContextMenuTrigger>
                        <MenuItem
                            key={index}
                            index={index}
                            device={device}
                            setSelectedDevice={setSelectedDevice}
                        />
                    </ContextMenuTrigger>
                    <ItemContextMenu
                        device={device}
                        deleteDevice={deleteDevice}
                        setSelectedDevice={setSelectedDevice}
                        handleNavigateToDevice={handleNavigateToDevice}
                    />
                </ContextMenu>
            ))}
            <DropdownMenuSeparator />
            <Button variant="ghost" className="w-full" onClick={() => handleNavigateToDevice("add")}>
                <Plus className="size-4" /> {en.deviceSwitcher.addButtonLabel}
            </Button>
        </DropdownMenuContent>
    );
});

const MenuItem = observer((
    props: {
        index: number;
        device: Device,
        setSelectedDevice: (device: Device) => void;
    }
) => {
    const {index, device, setSelectedDevice} = props;

    const IconComponent = LogoMap[device?.logo as LogoKey] || GalleryVerticalEnd;

    return (
        <DropdownMenuItem
            key={device.name}
            onClick={() => setSelectedDevice(device)}
            className="gap-2 p-2"
        >
            <div className="flex size-6 items-center justify-center rounded-md border">
                <IconComponent className="size-3.5 shrink-0" />
            </div>
            {device.name}
            <DropdownMenuShortcut>⌘{index + 1}</DropdownMenuShortcut>
        </DropdownMenuItem>
    );
});

const ItemContextMenu = observer((
    props: {
        device: Device,
        setSelectedDevice: (device: Device) => void
        deleteDevice: (hash: string) => void;
        handleNavigateToDevice: (variant: DeviceVariant, deviceName?: string, hash?: string) => void
    }
) => {
    const {device, setSelectedDevice, deleteDevice, handleNavigateToDevice} = props;


    return (
        <ContextMenuContent className="w-48">
            <ContextMenuGroup>
                <ContextMenuItem onClick={() => setSelectedDevice(device)}>
                    {en.deviceSwitcher.contextMenu.select}
                    <ContextMenuShortcut>⌘[</ContextMenuShortcut>
                </ContextMenuItem>
                <ContextMenuItem onClick={() => handleNavigateToDevice("edit", device.name, device.hash)}>
                    {en.deviceSwitcher.contextMenu.edit}
                    <ContextMenuShortcut>⌘]</ContextMenuShortcut>
                </ContextMenuItem>
                <ContextMenuItem onClick={() => handleNavigateToDevice("inspect", device.name, device.hash)}>
                    {en.deviceSwitcher.contextMenu.info}
                    <ContextMenuShortcut>⌘i</ContextMenuShortcut>
                </ContextMenuItem>
                <ContextMenuSeparator />
                <ContextMenuGroup onClick={() => deleteDevice(device.hash)}>
                    <ContextMenuItem variant="destructive">
                        <TrashIcon />
                        {en.deviceSwitcher.contextMenu.delete}
                    </ContextMenuItem>
                </ContextMenuGroup>
            </ContextMenuGroup>
        </ContextMenuContent>
    );
});


export default DeviceSwitcher;