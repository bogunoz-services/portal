import type {NotificationStoreInterface} from "@/stores/notification-store.ts";
import type {UpdateStoreInterface} from "@/stores/update-store.ts";
import { observer } from "mobx-react-lite"
import AppSidebar from "@/components/layout/sidebar/AppSidebar.tsx"
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar.tsx"
import { Separator } from "@/components/ui/separator.tsx"
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator
} from "@/components/ui/breadcrumb.tsx"
import type { Device } from "@/models/device/device.ts"
import { Outlet, useMatches } from "react-router-dom"
import {Fragment, useState} from "react"
import {Play, Square} from "lucide-react";
import {Button} from "@/components/ui/button.tsx";
import ThemeToggle from "@/components/layout/header/ThemeToggle.tsx";
import {en} from "@/text/en.ts";
import {cn} from "cn";
import type {NavigationHandler} from "@/roots/navigation-handler.ts";
import type {AppUser} from "@/features/auth/app-user.ts";
import type {ProviderName} from "@/lib/firebase.ts";
import type {UseFormReturn} from "react-hook-form";
import * as z from "zod";
import type {LoginFormMode} from "@/components/layout/auth/LoginForm.tsx";
import type {loginFormSchema} from "@/features/auth/login-form-schema.ts";

interface SidebarProps {
    setSelectedDevice: (device: Device) => void
    getDevices: () => Promise<Device[]>
    getDevicesRevision: () => number
    deleteDevice: (hash: string) => Promise<void>
    navigation: NavigationHandler

    getDeviceConnectionStatus: () => boolean | null;

    handleOnStart: () => Promise<void>
    handleOnStop: () => Promise<void>

    showDQQSControlPanel: () => boolean
    isMeasurementStarted: () => boolean

    getUser: () => AppUser | null
    isUserLoggedIn: () => boolean
    loginForm: UseFormReturn<any, any, any>
    onProviderLogin: (name: ProviderName) => Promise<boolean>
    onEmailLogin: (data: z.infer<typeof loginFormSchema>, mode: LoginFormMode) => Promise<boolean>
    onLogout: () => Promise<void>
    notificationStore: NotificationStoreInterface
    updateStore: UpdateStoreInterface
}

const Sidebar = observer((props: SidebarProps) => {
    const { getDevices, getDevicesRevision, deleteDevice, navigation, getDeviceConnectionStatus, setSelectedDevice,
        handleOnStart, handleOnStop, showDQQSControlPanel, isMeasurementStarted,
        getUser, isUserLoggedIn, loginForm, onProviderLogin, onEmailLogin, onLogout, notificationStore, updateStore } = props

    return (
        <SidebarProvider>
            <AppSidebar
                variant="inset"
                setSelectedDevice={setSelectedDevice}
                getDevices={getDevices}
                getDevicesRevision={getDevicesRevision}
                deleteDevice={deleteDevice}
                navigation={navigation}
                getDeviceConnectionStatus={getDeviceConnectionStatus}
                getUser={getUser}
                isUserLoggedIn={isUserLoggedIn}
                loginForm={loginForm}
                onProviderLogin={onProviderLogin}
                onEmailLogin={onEmailLogin}
                onLogout={onLogout}
                notificationStore={notificationStore}
                updateStore={updateStore}
            />
            <Inset
                handleOnStop={handleOnStop}
                handleOnStart={handleOnStart}
                showDQQSControlPanel={showDQQSControlPanel}
                isMeasurementStarted={isMeasurementStarted}
            />
        </SidebarProvider>
    )
})

const Inset = observer((
    props: {
        handleOnStart: () => Promise<void>
        handleOnStop: () => Promise<void>
        showDQQSControlPanel: () => boolean
        isMeasurementStarted: () => boolean
    }
) => {
    const {handleOnStart, handleOnStop, showDQQSControlPanel, isMeasurementStarted} = props;
    const matches = useMatches()

    const crumbs = matches
        .filter((m) => Boolean((m.handle as any)?.crumb))
        .map((m) => (m.handle as any).crumb(m))

    return (
        <SidebarInset className="min-w-0 overflow-hidden">
            <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-2 border-b bg-background/80 backdrop-blur-xl supports-backdrop-filter:bg-background/60">
                <div className="flex min-w-0 items-center gap-2 px-4">
                    <SidebarTrigger className="-ml-1" />
                    <Separator
                        orientation="vertical"
                        className="mr-2 data-[orientation=vertical]:h-4"
                    />
                    <Breadcrumb>
                        <BreadcrumbList>
                            {crumbs.map((crumb, i) => (
                                <Fragment key={i}>
                                    {i > 0 && <BreadcrumbSeparator className="hidden md:block" />}
                                    <BreadcrumbItem className={i < crumbs.length - 1 ? "hidden md:block" : ""}>
                                        {i === crumbs.length - 1
                                            ? <BreadcrumbPage className="font-medium">{crumb}</BreadcrumbPage>
                                            : <BreadcrumbLink href="#">{crumb}</BreadcrumbLink>}
                                    </BreadcrumbItem>
                                </Fragment>
                            ))}
                        </BreadcrumbList>
                    </Breadcrumb>
                </div>

                <div className="ml-auto flex items-center gap-2 px-4">
                    {showDQQSControlPanel() && (
                        <ControlPanel
                            handleOnStart={handleOnStart}
                            handleOnStop={handleOnStop}
                            isMeasurementStarted={isMeasurementStarted}
                        />
                    )}
                    <ThemeToggle />
                </div>
            </header>
            <div className="mx-auto flex w-full max-w-[1600px] min-w-0 flex-1 flex-col gap-6 px-4 pb-10 md:px-6">
                <Outlet />
            </div>
        </SidebarInset>
    )
})


const ControlPanel = observer(
    (props: {
        handleOnStart: () => Promise<void>;
        handleOnStop: () => Promise<void>;
        isMeasurementStarted: () => boolean;
    }) => {
        const { handleOnStart, handleOnStop, isMeasurementStarted } = props;
        const [pending, setPending] = useState(false);
        const started = isMeasurementStarted();

        const run = async (action: () => Promise<void>) => {
            setPending(true);
            try {
                await action();
            } finally {
                setPending(false);
            }
        };

        return (
            <div className="flex items-center gap-0.5 rounded-lg border bg-card p-0.5">
                <span
                    className={cn(
                        "mx-1.5 flex items-center gap-1.5 text-xs font-medium",
                        started ? "text-success" : "text-muted-foreground",
                    )}
                    role="status"
                >
                    <span className="relative flex size-2">
                        {started && (
                            <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-40" />
                        )}
                        <span className={cn("relative inline-flex size-2 rounded-full", started ? "bg-success" : "bg-muted-foreground/50")} />
                    </span>
                </span>
                <Button
                    size="sm"
                    variant="ghost"
                    title={en.header.start}
                    disabled={pending}
                    onClick={() => run(handleOnStart)}
                >
                    <Play className="fill-current" />
                    {en.header.start}
                </Button>
                <Button
                    size="sm"
                    variant={started ? "destructive" : "ghost"}
                    title={en.header.stop}
                    disabled={pending}
                    onClick={() => run(handleOnStop)}
                >
                    <Square className="fill-current" />
                    {en.header.stop}
                </Button>
            </div>
        );
    }
);


export default Sidebar
