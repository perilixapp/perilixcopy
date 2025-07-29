import { auth } from "./firebase";
import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    updateProfile,
    signInWithPopup,
    GoogleAuthProvider
} from "firebase/auth";

// Test function to verify Firebase is working
export const testFirebaseConnection = () => {
    console.log("Firebase auth object:", auth);
    console.log("Firebase auth app:", auth.app);
    console.log("Firebase auth config:", auth.config);
    return auth !== null && auth !== undefined;
};

export const doCreateUserWithEmailAndPassword = async (name, email, password) => {
    try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);

        // Update the user's display name
        await updateProfile(userCredential.user, {
            displayName: name
        });

        return {
            success: true,
            user: userCredential.user
        };
    } catch (error) {
        console.error("Firebase signup error:", error);
        return {
            success: false,
            message: getErrorMessage(error.code)
        };
    }
};

export const doSignInWithEmailAndPassword = async (email, password) => {
    try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        return {
            success: true,
            user: userCredential.user
        };
    } catch (error) {
        return {
            success: false,
            message: getErrorMessage(error.code)
        };
    }
};

export const doSignInWithGoogle = async () => {
    try {
        const provider = new GoogleAuthProvider();
        const userCredential = await signInWithPopup(auth, provider);

        return {
            success: true,
            user: userCredential.user
        };
    } catch (error) {
        return {
            success: false,
            message: getErrorMessage(error.code)
        };
    }
};

export const doSignOut = async () => {
    try {
        await signOut(auth);
        return { success: true };
    } catch (error) {
        return {
            success: false,
            message: "Failed to sign out"
        };
    }
};

// Helper function to convert Firebase error codes to user-friendly messages
const getErrorMessage = (errorCode) => {
    switch (errorCode) {
        case 'auth/email-already-in-use':
            return 'An account with this email already exists';
        case 'auth/weak-password':
            return 'Password should be at least 6 characters';
        case 'auth/invalid-email':
            return 'Please enter a valid email address';
        case 'auth/user-not-found':
            return 'No account found with this email';
        case 'auth/wrong-password':
            return 'Incorrect password';
        case 'auth/invalid-credential':
            return 'Invalid email or password';
        case 'auth/too-many-requests':
            return 'Too many failed attempts. Please try again later';
        case 'auth/operation-not-allowed':
            return 'Email/password authentication is not enabled. Please contact support.';
        case 'auth/configuration-not-found':
            return 'Firebase configuration error. Please contact support.';
        default:
            return `Authentication error: ${errorCode}. Please try again or contact support.`;
    }
};
