import React, { createContext, useContext, useState, useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../firebase/firebase";
import { doCreateUserWithEmailAndPassword, doSignInWithEmailAndPassword, doSignInWithGoogle, doSignOut } from "../firebase/auth";

interface User {
  uid: string;
  email: string;
  displayName: string | null;
  usage?: {
    canAnalyze: boolean;
    totalUsed: number;
    remaining: number;
    isPremium: boolean;
  };
}

interface AuthResponse {
  success: boolean;
  message?: string;
  user?: User;
}

interface SignUpRequest {
  name: string;
  email: string;
  password: string;
}

interface SignInRequest {
  email: string;
  password: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  signUp: (data: SignUpRequest) => Promise<AuthResponse>;
  signIn: (data: SignInRequest) => Promise<AuthResponse>;
  signInWithGoogle: () => Promise<AuthResponse>;
  signOut: () => Promise<void>;
  checkAuthStatus: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Listen for authentication state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        setUser({
          uid: firebaseUser.uid,
          email: firebaseUser.email || "",
          displayName: firebaseUser.displayName,
          usage: {
            canAnalyze: true,
            totalUsed: 0,
            remaining: 3,
            isPremium: false
          }
        });
      } else {
        setUser(null);
      }
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signUp = async (data: SignUpRequest): Promise<AuthResponse> => {
    try {
      const result = await doCreateUserWithEmailAndPassword(data.name, data.email, data.password);
      return result;
    } catch (error) {
      console.error("AuthContext signup error:", error);
      return {
        success: false,
        message: "Failed to create account"
      };
    }
  };

  const signIn = async (data: SignInRequest): Promise<AuthResponse> => {
    try {
      const result = await doSignInWithEmailAndPassword(data.email, data.password);
      return result;
    } catch (error) {
      return {
        success: false,
        message: "Failed to sign in"
      };
    }
  };

  const signInWithGoogle = async (): Promise<AuthResponse> => {
    try {
      const result = await doSignInWithGoogle();
      return result;
    } catch (error) {
      return {
        success: false,
        message: "Failed to sign in with Google"
      };
    }
  };

  const signOut = async () => {
    try {
      await doSignOut();
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  const checkAuthStatus = async () => {
    // Firebase handles auth state automatically through onAuthStateChanged
    // This function is kept for compatibility but doesn't need to do anything
  };

  const value: AuthContextType = {
    user,
    isLoading,
    signUp,
    signIn,
    signInWithGoogle,
    signOut,
    checkAuthStatus,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
