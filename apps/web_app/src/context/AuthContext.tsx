
import {
    createContext,
    useContext,
    useEffect,
    useState,
    type ReactNode,
} from "react";

import {
    onAuthStateChanged,
    type User,
} from "firebase/auth";

import {
    doc,
    getDoc,
} from "firebase/firestore";

import { auth, db } from "../services/firebase";

export type UserRole =
    | "admin"
    | "management"
    | "maintenance"
    | "supervisor";

export interface UserProfile {
    uid: string;
    email: string;
    displayName: string;
    role: UserRole;
    isActive: boolean;
}

interface AuthContextType {
    user: User | null;
    userProfile: UserProfile | null;
    role: UserRole | null;
    loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(
    undefined
);

export function AuthProvider({
    children,
}: {
    children: ReactNode;
}) {
    const [user, setUser] = useState<User | null>(null);
    const [userProfile, setUserProfile] =
        useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(
            auth,
            async (currentUser) => {
                setUser(currentUser);
                setUserProfile(null);

                if (!currentUser) {
                    console.log("No authenticated user.");
                    setLoading(false);
                    return;
                }

                setLoading(true);

                try {
                    console.log("Authenticated UID:", currentUser.uid);

                    const userRef = doc(db, "users", currentUser.uid);
                    const userSnapshot = await getDoc(userRef);

                    console.log(
                        "Firestore document exists:",
                        userSnapshot.exists()
                    );

                    if (!userSnapshot.exists()) {
                        console.error(
                            "User document not found:",
                            `users/${currentUser.uid}`
                        );
                        return;
                    }

                    const profile = userSnapshot.data();

                    console.log("Firestore profile:", profile);
                    console.log("Role:", profile.role);
                    console.log("isActive:", profile.isActive);
                    console.log(
                        "isActive type:",
                        typeof profile.isActive
                    );

                    const validRoles: UserRole[] = [
                        "admin",
                        "management",
                        "maintenance",
                        "supervisor",
                    ];

                    if (!validRoles.includes(profile.role)) {
                        console.error(
                            "Invalid user role:",
                            profile.role
                        );
                        return;
                    }

                    if (profile.isActive !== true) {
                        console.error(
                            "Account is inactive or isActive is not Boolean true."
                        );
                        return;
                    }

                    setUserProfile({
                        uid: currentUser.uid,
                        email: currentUser.email ?? "",
                        displayName: profile.displayName ?? "",
                        role: profile.role,
                        isActive: profile.isActive,
                    });

                    console.log("User profile loaded successfully.");

                } catch (error) {
                    console.error(
                        "Error retrieving user profile:",
                        error
                    );
                } finally {
                    setLoading(false);
                }
            }
        );

        return () => unsubscribe();
    }, []);

    return (
        <AuthContext.Provider
            value={{
                user,
                userProfile,
                role: userProfile?.role ?? null,
                loading,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error(
            "useAuth must be used within an AuthProvider"
        );
    }

    return context;
}
