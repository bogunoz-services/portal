import {observer} from "mobx-react-lite";
import {BellOff, ChevronRight} from "lucide-react";
import {formatDistanceToNow} from "date-fns";
import {Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle} from "@/components/ui/dialog.tsx";
import {Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle} from "@/components/ui/empty.tsx";
import type {NotificationStoreInterface} from "@/stores/notification-store.ts";
import {en} from "@/text/en.ts";
import {cn} from "cn";

interface NotificationsDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    notificationStore: NotificationStoreInterface;
}

const NotificationsDialog = observer((props: NotificationsDialogProps) => {
    const {open, onOpenChange, notificationStore} = props;
    const notifications = notificationStore.getAll();

    const handleOpen = (id: string) => {
        onOpenChange(false);
        notificationStore.open(id);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>{en.notificationsPanel.title}</DialogTitle>
                    <DialogDescription>{en.notificationsPanel.description}</DialogDescription>
                </DialogHeader>

                {notifications.length === 0 ? (
                    <Empty className="py-6">
                        <EmptyHeader>
                            <EmptyMedia variant="icon"><BellOff/></EmptyMedia>
                            <EmptyTitle>{en.notificationsPanel.emptyTitle}</EmptyTitle>
                            <EmptyDescription>{en.notificationsPanel.emptyDescription}</EmptyDescription>
                        </EmptyHeader>
                    </Empty>
                ) : (
                    <ul className="-mx-2 flex flex-col gap-1">
                        {notifications.map((notification) => (
                            <li key={notification.id}>
                                <button
                                    type="button"
                                    onClick={() => handleOpen(notification.id)}
                                    className="flex w-full items-start gap-3 rounded-md px-2 py-2 text-left hover:bg-accent focus-visible:bg-accent focus-visible:outline-none"
                                >
                                    <span
                                        aria-hidden
                                        className={cn("mt-1.5 size-2 shrink-0 rounded-full", notification.read ? "bg-transparent" : "bg-primary")}
                                    />
                                    <span className="grid flex-1 gap-0.5">
                                        <span className="text-sm font-medium">{notification.title}</span>
                                        {notification.description &&
                                            <span className="text-xs text-muted-foreground">{notification.description}</span>}
                                        <span className="text-xs text-muted-foreground">
                                            {formatDistanceToNow(notification.createdAt, {addSuffix: true})}
                                        </span>
                                    </span>
                                    {notification.onOpen && <ChevronRight className="mt-1 size-4 text-muted-foreground"/>}
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </DialogContent>
        </Dialog>
    );
});

export default NotificationsDialog;
