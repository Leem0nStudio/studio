
'use client';

import { initializeApp, getApps, getApp, FirebaseOptions } from 'firebase/app';
import { getAuth, signInAnonymously, onAuthStateChanged, User } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';

const firebaseConfig: FirebaseOptions = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// A simple check to see if the Firebase config is populated.
const isFirebaseConfigured = !!firebaseConfig.apiKey && firebaseConfig.apiKey !== 'YOUR_API_KEY';

// Initialize Firebase
const app = !getApps().length && isFirebaseConfigured ? initializeApp(firebaseConfig) : (getApps().length > 0 ? getApp() : undefined);
const auth = app ? getAuth(app) : undefined;
const firestore = app ? getFirestore(app) : undefined;


// Auth Context
interface AuthContextType {
    user: User | null | undefined;
    loading: boolean;
    error?: Error;
}

const AuthContext = createContext<AuthContextType>({ user: null, loading: true });

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [user, loading, error] = auth ? useAuthState(auth) : [null, false, undefined];

    useEffect(() => {
        // This effect runs only on the client, after the component mounts.
        // It attempts to sign in the user anonymously if Firebase is configured.
        const signIn = async () => {
            if (!auth) return;
            try {
                await signInAnonymously(auth);
            } catch (error) {
                console.error("Anonymous sign-in failed:", error);
            }
        };
        
        if (isFirebaseConfigured && !user && !loading) {
            signIn();
        }

    }, [user, loading]);


    return (
        <AuthContext.Provider value={{ user, loading: loading || !isFirebaseConfigured, error }}>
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
