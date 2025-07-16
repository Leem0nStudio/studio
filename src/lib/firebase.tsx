
'use client';

import { initializeApp, getApps, getApp, FirebaseOptions, FirebaseApp } from 'firebase/app';
import { getAuth, onAuthStateChanged, User, GoogleAuthProvider, signInWithPopup, signOut as firebaseSignOut, initializeAuth, browserPopupRedirectResolver, Auth } from 'firebase/auth';
import { getFirestore, doc, getDoc, setDoc } from 'firebase/firestore';
import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';

const firebaseConfig: FirebaseOptions = {
  apiKey: "AIzaSyAI3L0s5nYjHBZOGBJEam1fNohftQdSedE",
  authDomain: "trastero-62454.firebaseapp.com",
  projectId: "trastero-62454",
  storageBucket: "trastero-62454.appspot.com",
  messagingSenderId: "639160643462",
  appId: "1:639160643462:web:d71e66e1a96126fe828607",
  measurementId: "G-9NNQMKYC35"
};

export const isFirebaseConfigured = !!(firebaseConfig.apiKey && firebaseConfig.apiKey !== 'YOUR_API_KEY' && firebaseConfig.projectId);

// Initialize Firebase App, which is safe on both server and client
const app: FirebaseApp | undefined = isFirebaseConfigured ? (!getApps().length ? initializeApp(firebaseConfig) : getApp()) : undefined;
const firestore = app ? getFirestore(app) : undefined;

// Auth and Provider are initialized client-side only
let auth: Auth | undefined;
let provider: GoogleAuthProvider | undefined;

if (typeof window !== 'undefined' && app) {
    auth = initializeAuth(app, {
        persistence: undefined,
        popupRedirectResolver: browserPopupRedirectResolver,
    });
    provider = new GoogleAuthProvider();
}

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
    // useAuthState needs a valid auth instance.
    const [user, loadingFromHook, errorFromHook] = auth ? useAuthState(auth) : [undefined, true, undefined];
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<Error | undefined>(undefined);

    useEffect(() => {
        if (!isFirebaseConfigured) {
            setLoading(false);
            return;
        }

        if (!auth) {
            // This should not happen if window check is correct, but as a safeguard.
            console.error("Auth not initialized");
            setLoading(false);
            return;
        }
        
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            if (user) {
                const userRef = doc(firestore!, 'users', user.uid);
                const docSnap = await getDoc(userRef);

                if (!docSnap.exists()) {
                    try {
                        await setDoc(userRef, {
                            uid: user.uid,
                            email: user.email,
                            displayName: user.displayName,
                            photoURL: user.photoURL,
                            createdAt: new Date(),
                            language: 'en',
                            contentMode: 'sfw',
                            role: 'user',
                        });
                    } catch (e) {
                         console.error("Error creating user document:", e);
                         setError(e as Error);
                    }
                }
            }
            setLoading(false);
        }, (error) => {
            console.error("Auth state change error:", error);
            setError(error);
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const signInWithGoogle = async () => {
      if (!isFirebaseConfigured || !auth || !provider || !firestore) {
          throw new Error("Firebase is not configured or auth is not initialized.");
      };
      try {
        await signInWithPopup(auth, provider);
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
      user: user,
      loading: loading || loadingFromHook,
      error: error || errorFromHook,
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
