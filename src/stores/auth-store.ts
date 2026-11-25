import {auth, type ProviderName, providers} from "@/lib/firebase";
import {signInWithPopup, type UserCredential} from "firebase/auth";

export interface AuthStateInterface {
    signInWith: (name: ProviderName) => Promise<UserCredential | null>
}

class AuthStore implements AuthStateInterface {
    singInUser: UserCredential | null = null;

    setSingInUser = (userCredential: UserCredential) => this.singInUser = userCredential;

    getUserCredential = () => this.singInUser;

    signInWith = async (name: ProviderName) => {
        this.setSingInUser(await signInWithPopup(auth, providers[name]));

        return this.getUserCredential();
    }
}

export const authStore = new AuthStore();