import {auth, type ProviderName, providers} from "@/lib/firebase";
import {createUserWithEmailAndPassword, onAuthStateChanged, signInWithEmailAndPassword, signInWithPopup, signOut} from "firebase/auth";
import {AppUser} from "@/features/auth/app-user.ts";
import {action, makeAutoObservable, makeObservable, observable} from "mobx";

export interface AuthStateInterface {
    loginWithProvider: (name: ProviderName) => Promise<void>

    signInWithPassword: (login: string, password: string) => Promise<void>
    loginWithEmailAndPassword: (email: string, password: string) => Promise<void>
}

class AuthStore implements AuthStateInterface {
    user: AppUser | null = null;
    isReady = false;


    constructor() {
        makeAutoObservable(this);
        onAuthStateChanged(auth, (fbUser) => {
            this.user = fbUser ? AppUser.fromFirebase(fbUser) : null;
            this.isReady = true;
        });
    }

    _setUser = (user: AppUser | null) => this.user = user;



    loginWithProvider = async (provider: ProviderName) => {
        const credentials =  await signInWithPopup(auth, providers[provider]);
        this._setUser(AppUser.fromFirebase(credentials.user))
    }


    signInWithPassword = async (login, password) => {
        try {
            const userCredential = await createUserWithEmailAndPassword(auth, login, password);
            this._setUser(AppUser.fromFirebase(userCredential.user))
        } catch (error) {
            // TODO toast
            console.error(error);
        }

    }

    loginWithEmailAndPassword = async (email: string, password: string) => {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        this._setUser(AppUser.fromFirebase(userCredential.user))
    }

    onAuthStateChanged(auth: AuthStateInterface, user: AppUser) {
        // TODO logika co się stanie jeśli zostanie urzytkownik wylogowny
    }

    logout() {
        return signOut(auth);
    }
}

export const authStore = new AuthStore();