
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

export const isFirebaseConfigured = !!(firebaseConfig.apiKey && firebaseConfig.apiKey !== 'YOUR_API_KEY' && firebaseConfig.projectId);

const app = isFirebaseConfigured ? (!getApps().length ? initializeApp(firebaseConfig) : getApp()) : undefined;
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
    const [user, loadingFromHook, error] = auth ? useAuthState(auth) : [null, true, undefined];
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // If firebase is not configured, we stop loading and there's no user.
        if (!isFirebaseConfigured) {
            setLoading(false);
            return;
        }
        // Otherwise, the loading state is determined by the hook.
        setLoading(loadingFromHook);
    }, [loadingFromHook]);


    const signInWithGoogle = async () => {
      if (!isFirebaseConfigured || !auth || !provider || !firestore) {
          throw new Error("Firebase is not configured. Please add your credentials to the environment variables.");
      };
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
            contentMode: 'sfw', // default content mode
            role: 'user', // default role
          });
        }
      } catch (error) {
        console.error("Error signing in with Google: ", error);
        throw error;
      }
    };

    const signOut = async () => {
        if (!auth) return;
        await firebaseSignOut(auth);
    }
    
    const value = {
      user,
      loading,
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
