import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import {SidebarMenu, SidebarMenuButton, SidebarMenuItem} from "@/components/ui/sidebar";
import {observer} from "mobx-react-lite";
import {Ellipsis, MessageSquareDot, SquareArrowRightEnter, SquareArrowRightExit, UserCircle, UserRound} from "lucide-react";
import { en } from "@/text/en";
import {useState} from "react";
import type {UseFormReturn} from "react-hook-form";
import * as z from "zod";
import LoginDialog from "@/components/layout/sidebar/LoginDialog.tsx";
import LogoutDialog from "@/components/layout/sidebar/LogoutDialog.tsx";
import type {AppUser} from "@/features/auth/app-user.ts";
import type {ProviderName} from "@/lib/firebase.ts";
import type {LoginFormMode} from "@/components/layout/auth/LoginForm.tsx";
import type {loginFormSchema} from "@/features/auth/login-form-schema.ts";
import {cn} from "cn";

interface UserPanelProps {
    getUser: () => AppUser | null;
    isUserLoggedIn: () => boolean;

    loginForm: UseFormReturn<any, any, any>;
    onProviderLogin: (name: ProviderName) => Promise<boolean>;
    onEmailLogin: (data: z.infer<typeof loginFormSchema>, mode: LoginFormMode) => Promise<boolean>;
    onLogout: () => Promise<void>;
}

const UserPanel = observer((props: UserPanelProps) => {
    const { getUser, isUserLoggedIn, loginForm, onProviderLogin, onEmailLogin, onLogout } = props;
    const [loginOpen, setLoginOpen] = useState(false);
    const [logoutOpen, setLogoutOpen] = useState(false);

    const user = getUser();
    const userLogIn = isUserLoggedIn();

    return (
        <>
            <SidebarMenu>
                <SidebarMenuItem>
                    <DropdownMenu modal={false}>
                        <DropdownMenuTrigger asChild>
                            <SidebarMenuButton
                                size="lg"
                                className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                            >
                                <UserAvatar user={user} className="grayscale" />
                                <UserInfo user={user} />
                                <Ellipsis className="ml-auto size-4" />
                            </SidebarMenuButton>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                            className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
                            align="end"
                            sideOffset={4}
                        >
                            <DropdownMenuLabel className="p-0 font-normal">
                                <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                                    <UserAvatar user={user} />
                                    <UserInfo user={user} />
                                </div>
                            </DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuGroup>
                                {userLogIn &&
                                    <DropdownMenuItem>
                                        <UserCircle/>
                                        {en.sidebarUserPanel.account}
                                    </DropdownMenuItem>
                                }
                                <DropdownMenuItem>
                                    <MessageSquareDot />
                                    {en.sidebarUserPanel.notifications}
                                </DropdownMenuItem>
                            </DropdownMenuGroup>
                            <DropdownMenuSeparator />
                            {userLogIn ?
                                <DropdownMenuItem variant="destructive" onSelect={() => setLogoutOpen(true)}>
                                    <SquareArrowRightExit />
                                    {en.sidebarUserPanel.logOut}
                                </DropdownMenuItem> :
                                <DropdownMenuItem onSelect={() => setLoginOpen(true)}>
                                    <SquareArrowRightEnter />
                                    {en.sidebarUserPanel.logIn}
                                </DropdownMenuItem>
                            }
                        </DropdownMenuContent>
                    </DropdownMenu>
                </SidebarMenuItem>
            </SidebarMenu>
            <LoginDialog
                open={loginOpen}
                onOpenChange={setLoginOpen}
                loginForm={loginForm}
                onProviderLogin={onProviderLogin}
                onEmailLogin={onEmailLogin}
            />
            <LogoutDialog
                open={logoutOpen}
                onOpenChange={setLogoutOpen}
                onLogout={onLogout}
            />
        </>
    );
});

const UserAvatar = observer((props: { user: AppUser | null, className?: string }) => {
    const { user, className } = props;

    return (
        <Avatar className={cn("h-8 w-8 rounded-lg", className)}>
            {user?.photoUrl && <AvatarImage src={user.photoUrl} alt={user.displayName} />}
            <AvatarFallback className="rounded-lg">
                {user ? user.initials : <UserRound className="size-4" />}
            </AvatarFallback>
        </Avatar>
    );
});

const UserInfo = observer((props: { user: AppUser | null }) => {
    const { user } = props;

    return (
        <div className="grid flex-1 text-left text-sm leading-tight">
            <span className="truncate font-medium">{user?.displayName ?? en.sidebarUserPanel.guest}</span>
            <span className="truncate text-xs text-muted-foreground">
                {user?.email ?? en.sidebarUserPanel.notLoggedIn}
            </span>
        </div>
    );
});

export default UserPanel;
