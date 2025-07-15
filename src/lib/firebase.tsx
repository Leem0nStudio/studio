
'use client';

import { initializeApp, getApps, getApp, FirebaseOptions } from 'firebase/app';
import { getAuth, onAuthStateChanged, User, GoogleAuthProvider, signInWithPopup, signOut as firebaseSignOut } from 'firebase/auth';
import { getFirestore, doc, getDoc, setDoc } from 'firebase/firestore';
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

const isFirebaseConfigured = !!firebaseConfig.apiKey && firebaseConfig.apiKey !== 'YOUR_API_KEY';

const app = !getApps().length && isFirebaseConfigured ? initializeApp(firebaseConfig) : (getApps().length > 0 ? getApp() : undefined);
const auth = app ? getAuth(app) : undefined;
const firestore = app ? getFirestore(app) : undefined;
const provider = auth ? new GoogleAuthProvider() : undefined;


interface AuthContextType {
    user: User | null | undefined;
    loading: boolean;
    error?: Error;
    signInWithGoogle: () => Promise<void>;
    signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({ 
    user: null, 
    loading: true, 
    signInWithGoogle: async () => {},
    signOut: async () => {} 
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [user, loading, error] = auth ? useAuthState(auth) : [null, true, undefined];

    const signInWithGoogle = async () => {
      if (!auth || !provider || !firestore) return;
      try {
        const result = await signInWithPopup(auth, provider);
        const user = result.user;
        const userRef = doc(firestore, 'users', user.uid);
        const docSnap = await getDoc(userRef);

        if (!docSnap.exists()) {
          // Create a new user document if it doesn't exist
          await setDoc(userRef, {
            uid: user.uid,
            email: user.email,
            displayName: user.displayName,
            photoURL: user.photoURL,
            createdAt: new Date(),
            language: 'en', // default language
            contentMode: 'sfw' // default content mode
          });
        }
      } catch (error) {
        console.error("Error signing in with Google: ", error);
      }
    };

    const signOut = async () => {
        if (!auth) return;
        await firebaseSignOut(auth);
    }
    
    const value = {
      user,
      loading: loading || !isFirebaseConfigured,
      error,
      signInWithGoogle,
      signOut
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
