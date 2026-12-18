import {toast} from "sonner";
import {en} from "@/text/en.ts";

export interface NotificationMessage {
    title: string;
    description?: string;
}

export interface NotificationAction {
    label: string;
    onClick: () => void;
}

export interface NotificationOptions {
    // ten sam id zastępuje poprzedni toast zamiast dokładać kolejny
    id?: string;
    onRetry?: () => void;
    // własny przycisk w toaście (np. "Show results"); ma pierwszeństwo przed onRetry
    action?: NotificationAction;
}

export interface PromiseMessages {
    loading: string;
    success: NotificationMessage;
    error: NotificationMessage;
}

const DEFAULT_DURATION_MS = 4_000;
const ERROR_DURATION_MS = 8_000;

const toOptions = (message: NotificationMessage, options: NotificationOptions = {}, duration = DEFAULT_DURATION_MS) => ({
    id: options.id,
    description: message.description,
    duration,
    action: options.action ?? (options.onRetry
        ? {label: en.notifications.retry, onClick: options.onRetry}
        : undefined),
});

export const notify = {
    success: (message: NotificationMessage, options?: NotificationOptions) =>
        toast.success(message.title, toOptions(message, options)),

    info: (message: NotificationMessage, options?: NotificationOptions) =>
        toast.info(message.title, toOptions(message, options)),

    warning: (message: NotificationMessage, options?: NotificationOptions) =>
        toast.warning(message.title, toOptions(message, options, ERROR_DURATION_MS)),

    error: (message: NotificationMessage, options?: NotificationOptions) =>
        toast.error(message.title, toOptions(message, options, ERROR_DURATION_MS)),

    // toast bez limitu czasu; zamknij go success/error z tym samym id
    loading: (message: NotificationMessage, options?: NotificationOptions) =>
        toast.loading(message.title, {id: options?.id, description: message.description}),

    dismiss: (id: string) => toast.dismiss(id),

    // jeden toast przez całą akcję: "w trakcie..." -> sukces albo błąd
    promise: <T>(promise: Promise<T>, messages: PromiseMessages): Promise<T> => {
        toast.promise(promise, {
            loading: messages.loading,
            success: {
                message: messages.success.title,
                description: messages.success.description,
                duration: DEFAULT_DURATION_MS,
            },
            error: {
                message: messages.error.title,
                description: messages.error.description,
                duration: ERROR_DURATION_MS,
            },
        });
        return promise;
    },
};
