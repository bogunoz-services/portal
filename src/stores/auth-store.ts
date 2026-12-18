import {auth, type ProviderName, providers} from "@/lib/firebase";
import {
    createUserWithEmailAndPassword,
    GoogleAuthProvider,
    onAuthStateChanged,
    signInWithCredential,
    signInWithEmailAndPassword,
    signInWithPopup,
    signOut,
    type UserCredential
} from "firebase/auth";
import {FirebaseError} from "firebase/app";
import {invoke, isTauri} from "@tauri-apps/api/core";
import {AppUser} from "@/features/auth/app-user.ts";
import {action, makeObservable, observable} from "mobx";
import {notify, type NotificationMessage} from "@/lib/notify.ts";
import {en} from "@/text/en.ts";

export interface AuthStateInterface {
    getUser: () => AppUser | null
    isUserLoggedIn: () => boolean
    isAuthReady: () => boolean

    loginWithProvider: (name: ProviderName) => Promise<boolean>
    loginWithEmailAndPassword: (email: string, password: string) => Promise<boolean>
    registerWithEmailAndPassword: (email: string, password: string) => Promise<boolean>
    logout: () => Promise<void>
}

// użytkownik sam zamknął okno logowania - to nie błąd, nie pokazujemy toasta
const CANCELLED_ERROR_CODES = ["auth/popup-closed-by-user", "auth/cancelled-popup-request"];
// to samo w aplikacji desktopowej (src-tauri/src/google_auth.rs)
const DESKTOP_CANCELLED = "cancelled";

interface DesktopGoogleTokens {
    idToken: string;
    accessToken: string;
}

const NOTIFICATION_IDS = {
    auth: "auth",
};

class AuthStore implements AuthStateInterface {

    _user: AppUser | null = null;
    // false dopóki Firebase nie odtworzy sesji z poprzedniej wizyty
    _isReady: boolean = false;

    constructor() {
        makeObservable(this, {
            _user: observable,
            _setUser: action,

            _isReady: observable,
            _setReady: action,
        });

        // jedno źródło prawdy: login, wylogowanie i wygaśnięcie sesji przechodzą tędy
        onAuthStateChanged(auth, (fbUser) => {
            this._setUser(fbUser ? AppUser.fromFirebase(fbUser) : null);
            this._setReady(true);
        });
    }

    _setUser = (user: AppUser | null) => this._user = user;
    _setReady = (ready: boolean) => this._isReady = ready;

    getUser = () => this._user;

    isUserLoggedIn = () => this._user !== null;

    isAuthReady = () => this._isReady;

    loginWithProvider = async (provider: ProviderName) =>
        await this._signIn(
            () => isTauri() ? this._desktopProviderSignIn(provider) : signInWithPopup(auth, providers[provider]),
            en.notifications.login,
        );

    // WKWebView/WebView2 nie otwierają popupów Firebase: logowanie odbywa się w przeglądarce
    // systemowej (Rust, PKCE), a tutaj zamieniamy otrzymany token Google na sesję Firebase
    _desktopProviderSignIn = async (provider: ProviderName): Promise<UserCredential> => {
        if (provider !== "google") {
            throw new Error(`Provider ${provider} is not supported in the desktop app`);
        }
        const tokens = await invoke<DesktopGoogleTokens>("google_sign_in");
        try {
            return await signInWithCredential(auth, GoogleAuthProvider.credential(tokens.idToken, tokens.accessToken));
        } catch (error) {
            // invalid-credential oznacza tu odrzucony token Google, a nie złe hasło
            if (error instanceof FirebaseError && error.code === "auth/invalid-credential") {
                console.error("Firebase rejected the Google token:", error);
                throw new FirebaseError("auth/provider-rejected", error.message);
            }
            throw error;
        }
    };

    loginWithEmailAndPassword = async (email: string, password: string) =>
        await this._signIn(() => signInWithEmailAndPassword(auth, email, password), en.notifications.login);

    registerWithEmailAndPassword = async (email: string, password: string) =>
        await this._signIn(() => createUserWithEmailAndPassword(auth, email, password), en.notifications.register);

    logout = async () => {
        try {
            await signOut(auth);
            notify.success(en.notifications.logout.success, {id: NOTIFICATION_IDS.auth});
        } catch {
            notify.error(en.notifications.logout.error, {id: NOTIFICATION_IDS.auth});
        }
    }

    // true = zalogowano (dialog można zamknąć), false = błąd albo anulowanie
    _signIn = async (
        signIn: () => Promise<UserCredential>,
        messages: {success: NotificationMessage, error: NotificationMessage},
    ) => {
        try {
            const credentials = await signIn();
            const user = AppUser.fromFirebase(credentials.user);
            this._setUser(user);

            notify.success(
                {title: messages.success.title, description: user.displayName},
                {id: NOTIFICATION_IDS.auth},
            );
            return true;
        } catch (error) {
            if (!this._isCancelled(error)) {
                console.error("Sign-in failed:", error);
                notify.error(this._authErrorMessage(error, messages.error), {id: NOTIFICATION_IDS.auth});
            }
            return false;
        }
    }

    _isCancelled = (error: unknown) =>
        error === DESKTOP_CANCELLED || (error instanceof FirebaseError && CANCELLED_ERROR_CODES.includes(error.code));

    _authErrorMessage = (error: unknown, fallback: NotificationMessage): NotificationMessage => {
        if (!(error instanceof FirebaseError)) {
            return fallback;
        }

        switch (error.code) {
            case "auth/invalid-credential":
            case "auth/wrong-password":
            case "auth/user-not-found":
                return en.notifications.authErrors.invalidCredentials;
            case "auth/provider-rejected":
                return en.notifications.authErrors.providerRejected;
            case "auth/email-already-in-use":
                return en.notifications.authErrors.emailInUse;
            case "auth/weak-password":
                return en.notifications.authErrors.weakPassword;
            case "auth/too-many-requests":
                return en.notifications.authErrors.tooManyRequests;
            case "auth/account-exists-with-different-credential":
                return en.notifications.authErrors.differentProvider;
            case "auth/network-request-failed":
                return en.notifications.authErrors.network;
            default:
                return fallback;
        }
    }
}

export const authStore = new AuthStore();
