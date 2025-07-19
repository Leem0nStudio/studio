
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
    signInWithEmailAndPassword
} from 'firebase/auth';
import { getFirestore, doc, getDoc } from 'firebase/firestore';
import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react';
import { createUserProfile } from '@/lib/server/actions';

const firebaseConfig: FirebaseOptions = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
    measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

// Check if all necessary client-side Firebase config keys are present.
export const isFirebaseConfigured =
  !!firebaseConfig.apiKey &&
  !!firebaseConfig.authDomain &&
  !!firebaseConfig.projectId;

let app: FirebaseApp | undefined;
let auth: Auth | undefined;
let firestore: ReturnType<typeof getFirestore> | undefined;

// Only initialize Firebase if the configuration is provided
if (isFirebaseConfigured) {
    try {
        app = getApps().length ? getApp() : initializeApp(firebaseConfig);
        auth = initializeAuth(app, {
            popupRedirectResolver: browserPopupRedirectResolver,
        });
        firestore = getFirestore(app);
    } catch (e) {
        console.error("Firebase initialization failed. Make sure to provide Firebase config variables in your .env file.", e)
    }
} else {
    console.warn("Firebase configuration is missing. Client-side Firebase features will be disabled.");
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
        // If firebase is not configured, don't attempt to listen for auth state
        if (!auth || !firestore) {
            setLoading(false);
            return;
        }
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            if (user) {
                // User is signed in. Check if they have a profile document.
                const userDocRef = doc(firestore!, 'users', user.uid);
                const userDoc = await getDoc(userDocRef);
                if (!userDoc.exists()) {
                    // This is a new user (likely via Google Sign-In), create their profile.
                    const { uid, email, displayName, photoURL } = user;
                    try {
                        await createUserProfile({ uid, email, displayName, photoURL });
                    } catch (profileError) {
                        console.error("Failed to create user profile for new Google user:", profileError);
                        setError(profileError as Error);
                    }
                }
                setUser(user);
            } else {
                // User is signed out
                setUser(null);
            }
            setLoading(false);
        }, err => {
            setError(err);
            setLoading(false);
        });
        return () => unsubscribe();
    }, []);

    const signInWithGoogle = async () => {
      if (!auth) throw new Error("Firebase not configured.");
      const provider = new GoogleAuthProvider();
      setLoading(true);
      await signInWithRedirect(auth, provider);
    };
    
    const signInWithEmail = async (email: string, pass: string) => {
        if (!auth) throw new Error("Firebase not configured.");
        setLoading(true);
        await signInWithEmailAndPassword(auth, email, pass);
    }
    
    const createUser = async (email: string, pass: string) => {
        if (!auth) throw new Error("Firebase not configured.");
        setLoading(true);
        const userCredential = await createUserWithEmailAndPassword(auth, email, pass);
        
        // After successful creation in Auth, call the Server Action
        // to create the Firestore user document.
        if (userCredential.user) {
            const { uid, displayName, photoURL } = userCredential.user;
            await createUserProfile({ uid, email, displayName, photoURL });
        }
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
