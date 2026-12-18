import {action, makeObservable, observable} from "mobx";

// Powiadomienia w panelu użytkownika (menu "Notifications"). Na razie źródłem są aktualizacje
// aplikacji (update-store.ts); store jest ogólny, żeby inne moduły mogły dokładać swoje wpisy.
export interface AppNotification {
    id: string;
    title: string;
    description?: string;
    createdAt: Date;
    read: boolean;
    // kliknięcie wpisu w panelu (np. otwarcie okna z changelogiem)
    onOpen?: () => void;
}

export type NewNotification = Omit<AppNotification, "read" | "createdAt"> & {createdAt?: Date};

export interface NotificationStoreInterface {
    getAll: () => AppNotification[];
    unreadCount: () => number;
    open: (id: string) => void;
}

class NotificationStore implements NotificationStoreInterface {
    _items: AppNotification[] = [];

    constructor() {
        makeObservable(this, {
            _items: observable,
            upsert: action,
            open: action,
            markAllRead: action,
            remove: action,
        });
    }

    getAll = () => [...this._items].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

    unreadCount = () => this._items.filter((n) => !n.read).length;

    // Ten sam id zastępuje poprzedni wpis; zmieniona treść (np. nowsza wersja) znów jest nieprzeczytana
    upsert = (notification: NewNotification) => {
        const existing = this._items.find((n) => n.id === notification.id);
        const changed = !existing || existing.title !== notification.title || existing.description !== notification.description;
        const next: AppNotification = {
            ...notification,
            createdAt: notification.createdAt ?? existing?.createdAt ?? new Date(),
            read: changed ? false : existing.read,
        };
        this._items = existing
            ? this._items.map((n) => (n.id === notification.id ? next : n))
            : [...this._items, next];
    };

    open = (id: string) => {
        const notification = this._items.find((n) => n.id === id);
        if (!notification) {
            return;
        }
        notification.read = true;
        notification.onOpen?.();
    };

    markAllRead = () => this._items.forEach((n) => (n.read = true));

    remove = (id: string) => {
        this._items = this._items.filter((n) => n.id !== id);
    };
}

export const notificationStore = new NotificationStore();
