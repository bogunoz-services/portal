"use client"

import type {NotificationStoreInterface} from "@/stores/notification-store.ts";
import type {UpdateStoreInterface} from "@/stores/update-store.ts";
import {
    Sidebar,
    SidebarContent, SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarMenuButton
} from "@/components/ui/sidebar"
import { observer } from "mobx-react-lite"
import type { Device } from "@/models/device/device.ts"
import DeviceSwitcher from "@/components/layout/sidebar/DeviceSwitcher.tsx"
import type {ComponentProps} from "react";
import {ChartLine, Settings, SquareActivity, Table} from "lucide-react";
import {en} from "@/text/en.ts";
import UserPanel from "@/components/layout/sidebar/UserPanel.tsx";
import type {AppUser} from "@/features/auth/app-user.ts";
import type {ProviderName} from "@/lib/firebase.ts";
import type {UseFormReturn} from "react-hook-form";
import * as z from "zod";
import type {LoginFormMode} from "@/components/layout/auth/LoginForm.tsx";
import type {loginFormSchema} from "@/features/auth/login-form-schema.ts";
import {roots} from "@/roots/routes.ts";
import type {NavigationHandler} from "@/roots/navigation-handler.ts";

interface AppSidebarProps extends ComponentProps<typeof Sidebar> {
    setSelectedDevice: (device: Device) => void
    getDevices: () => Promise<Device[]>
    getDevicesRevision: () => number
    deleteDevice: (hash: string) => Promise<void>
    navigation: NavigationHandler
    getDeviceConnectionStatus: () => boolean | null;

    getUser: () => AppUser | null
    isUserLoggedIn: () => boolean
    loginForm: UseFormReturn<any, any, any>
    onProviderLogin: (name: ProviderName) => Promise<boolean>
    onEmailLogin: (data: z.infer<typeof loginFormSchema>, mode: LoginFormMode) => Promise<boolean>
    onLogout: () => Promise<void>
    notificationStore: NotificationStoreInterface
    updateStore: UpdateStoreInterface
}

const AppSidebar = observer((props: AppSidebarProps) => {
    const { getDevices, getDevicesRevision, deleteDevice, navigation, getDeviceConnectionStatus,
        setSelectedDevice, getUser, isUserLoggedIn, loginForm, onProviderLogin, onEmailLogin, onLogout, notificationStore, updateStore,
        ...sidebarProps } = props

    return (
        <Sidebar collapsible="offcanvas" {...sidebarProps}>
            <SidebarContent>
                <SidebarGroup>
                    <SidebarGroupLabel>{en.sidebarGroups.daqs}</SidebarGroupLabel>
                    <SidebarGroupContent className="pl-2 flex flex-col gap-2 font-light">
                        <DeviceSwitcher
                            setSelectedDevice={setSelectedDevice}
                            getDevices={getDevices}
                            getDevicesRevision={getDevicesRevision}
                            deleteDevice={deleteDevice}
                            getDeviceConnectionStatus={getDeviceConnectionStatus}
                            handleNavigateToDevice={navigation.toDevice}
                        />
                        <SidebarMenuButton isActive={navigation.isActive(roots.dashboard)} onClick={navigation.toDashboard}>
                            <ChartLine/>
                            <span>{en.sidebarTabs.dashboardPage}</span>
                        </SidebarMenuButton>
                        <SidebarMenuButton isActive={navigation.isActive(roots.dataTable)} onClick={navigation.toDataTable}>
                            <Table/>
                            <span>{en.sidebarTabs.experimentData}</span>
                        </SidebarMenuButton>
                    </SidebarGroupContent>
                </SidebarGroup>
                <SidebarGroup>
                    <SidebarGroupLabel>{en.sidebarGroups.fittings}</SidebarGroupLabel>
                    <SidebarGroupContent className="pl-2 flex flex-col gap-2 font-light">
                        <SidebarMenuButton isActive={navigation.isActive(roots.fittingsSettings)} onClick={navigation.toFittingsSettings}>
                            <Settings/>
                            <span>{en.sidebarTabs.fittingsSettings}</span>
                        </SidebarMenuButton>
                        <SidebarMenuButton isActive={navigation.isActive(roots.fittingsDashboard)} onClick={navigation.toFittingsDashboard}>
                            <SquareActivity/>
                            <span>{en.sidebarTabs.fittings}</span>
                        </SidebarMenuButton>
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>
            <SidebarFooter>
                <UserPanel
                    getUser={getUser}
                    isUserLoggedIn={isUserLoggedIn}
                    loginForm={loginForm}
                    onProviderLogin={onProviderLogin}
                    onEmailLogin={onEmailLogin}
                    onLogout={onLogout}
                notificationStore={notificationStore}
                updateStore={updateStore}
                />
            </SidebarFooter>
        </Sidebar>
    )
})

export default AppSidebar