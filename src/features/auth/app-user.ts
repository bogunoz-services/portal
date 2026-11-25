import type {User as FirebaseUser} from "firebase/auth";

export class AppUser {
    constructor(
        readonly uid: string,
        readonly displayName: string,
        readonly email: string | null,
        readonly photoUrl: string | null,
    ) {}

    static fromFirebase(user: FirebaseUser): AppUser {
        return new AppUser(
            user.uid,
            user.displayName ?? user.email ?? "Unknown",
            user.email,
            user.photoURL,
        );
    }

    get initials(): string {
        return this.displayName
            .split(/\s+/)
            .filter(Boolean)
            .slice(0, 2)
            .map((p) => p[0]!.toUpperCase())
            .join("");
    }
}