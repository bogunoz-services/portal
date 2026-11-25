import {auth, type ProviderName, providers} from "@/lib/firebase";
import {onAuthStateChanged, signInWithPopup, signOut} from "firebase/auth";
import {AppUser} from "@/features/auth/app-user.ts";
import { makeAutoObservable } from "mobx";

export interface AuthStateInterface {
    login: (name: ProviderName) => Promise<void>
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

    async login(provider: ProviderName) {
        await signInWithPopup(auth, providers[provider]);
    }

    logout() {
        return signOut(auth);
    }
}

export const authStore = new AuthStore();