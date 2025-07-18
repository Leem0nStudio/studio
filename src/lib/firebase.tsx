
'use client';

import { initializeApp, getApps, getApp, FirebaseOptions, FirebaseApp } from 'firebase/app';
import { 
    getAuth, 
    onAuthStateChanged, 
    User, 
    GoogleAuthProvider, 
    signInWithRedirect, 
    signOut as firebaseSignOut, 
    Auth, 
    initializeAuth, 
    browserPopupRedirectResolver,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    browserLocalPersistence, // Import local persistence
    setPersistence
} from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react';

const firebaseConfig: FirebaseOptions = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
    measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

export const isFirebaseConfigured = !!(firebaseConfig.apiKey && firebaseConfig.projectId);

// Initialize Firebase App, which is safe on both server and client
const app: FirebaseApp | undefined = isFirebaseConfigured ? (!getApps().length ? initializeApp(firebaseConfig) : getApp()) : undefined;
const firestore = app ? getFirestore(app) : undefined;

// Auth and Provider are initialized client-side only
let auth: Auth | undefined;
let provider: GoogleAuthProvider | undefined;

// This check ensures firebase auth is only initialized on the client
if (typeof window !== 'undefined' && app && !getApps().find(a => a.name === 'authApp')) {
    auth = initializeAuth(app, {
        persistence: browserLocalPersistence, // Use local persistence by default
        popupRedirectResolver: browserPopupRedirectResolver,
    });
    provider = new GoogleAuthProvider();
} else if (getApps().length > 0) {
    auth = getAuth(app);
}

interface AuthContextType {
    user: User | null | undefined;
    loading: boolean;
    error?: Error;
    signInWithGoogle: () => Promise<void>;
    signInWithEmail: (email: string, pass: string) => Promise<void>;
    createUser: (email: string, pass: string) => Promise<void>;
    signOut: () => Promise<void>;
    getIdToken: () => Promise<string>;
}

const AuthContext = createContext<AuthContextType>({
    user: null,
    loading: true,
    signInWithGoogle: async () => {},
    signInWithEmail: async () => {},
    createUser: async () => {},
    signOut: async () => {},
    getIdToken: async () => '',
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [user, setUser] = useState<User | null | undefined>(undefined);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<Error | undefined>(undefined);

    useEffect(() => {
        if (!isFirebaseConfigured || !auth) {
            setLoading(false);
            return;
        }

        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            setUser(user); // Simply set the user object. Profile creation is handled server-side.
            setLoading(false);
        }, (error) => {
            console.error("Auth state change error:", error);
            setError(error);
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const signInWithGoogle = async () => {
      if (!isFirebaseConfigured || !auth || !provider) {
          throw new Error("Firebase is not configured or auth is not initialized.");
      };
      setLoading(true);
      try {
        await setPersistence(auth, browserLocalPersistence);
        await signInWithRedirect(auth, provider);
      } catch (error) {
        console.error("Error signing in with Google: ", error);
        setLoading(false);
        throw error;
      }
    };
    
    const signInWithEmail = async (email: string, pass: string) => {
        if (!auth) throw new Error("Auth not initialized");
        setLoading(true);
        await setPersistence(auth, browserLocalPersistence);
        await signInWithEmailAndPassword(auth, email, pass);
    }
    
    const createUser = async (email: string, pass: string) => {
        if (!auth) throw new Error("Auth not initialized");
        setLoading(true);
        await setPersistence(auth, browserLocalPersistence);
        // This just creates the user in Firebase Auth.
        // The server-side trigger will handle creating the Firestore document.
        await createUserWithEmailAndPassword(auth, email, pass);
    }

    const signOut = async () => {
        if (!auth) return;
        await firebaseSignOut(auth);
    }
    
    const getIdToken = useCallback(async () => {
        if (!auth?.currentUser) {
            throw new Error("User not authenticated.");
        }
        return auth.currentUser.getIdToken();
    }, []);

    const value = {
      user,
      loading,
      error,
      signInWithGoogle,
      signInWithEmail,
      createUser,
      signOut,
      getIdToken
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export { app, auth, firestore };
