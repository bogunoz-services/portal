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
import {Fragment} from "react"
import MeasurementControl from "@/components/layout/header/MeasurementControl.tsx";
import ThemeToggle from "@/components/layout/header/ThemeToggle.tsx";
import {en} from "@/text/en.ts";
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
    getMeasurementStartedAt: () => number | null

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
        handleOnStart, handleOnStop, showDQQSControlPanel, isMeasurementStarted, getMeasurementStartedAt,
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
                getMeasurementStartedAt={getMeasurementStartedAt}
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
        getMeasurementStartedAt: () => number | null
    }
) => {
    const {handleOnStart, handleOnStop, showDQQSControlPanel, isMeasurementStarted, getMeasurementStartedAt} = props;
    const matches = useMatches()

    const crumbs = matches
        .filter((m) => Boolean((m.handle as any)?.crumb))
        .map((m) => (m.handle as any).crumb(m))

    return (
        <SidebarInset className="min-w-0 overflow-clip">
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
                        <MeasurementControl
                            handleOnStart={handleOnStart}
                            handleOnStop={handleOnStop}
                            isMeasurementStarted={isMeasurementStarted}
                            getMeasurementStartedAt={getMeasurementStartedAt}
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


export default Sidebar
