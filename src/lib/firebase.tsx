
'use client';

import { initializeApp, getApps, getApp, FirebaseOptions, FirebaseApp } from 'firebase/app';
import { 
    getAuth, 
    onAuthStateChanged, 
    User, 
    GoogleAuthProvider, 
    signInWithPopup, // <--- Cambiado de signInWithRedirect a signInWithPopup
    signOut as firebaseSignOut, 
    Auth, 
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
        auth = getAuth(app); 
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
        if (!auth || !firestore) {
            setLoading(false);
            return;
        }
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            if (user) {
                const userDocRef = doc(firestore!, 'users', user.uid);
                const userDoc = await getDoc(userDocRef);
                if (!userDoc.exists()) {
                    const { uid, email, displayName, photoURL } = user;
                    try {
                        await createUserProfile({ uid, email, displayName, photoURL });
                    } catch (profileError) {
                        console.error("Failed to create user profile for new user:", profileError);
                        setError(profileError as Error);
                    }
                }
                setUser(user);
            } else {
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
      // El signInWithPopup abre una ventana emergente y devuelve un resultado cuando se cierra.
      // Esto evita la redirección de página completa y los problemas asociados.
      await signInWithPopup(auth, provider);
      // El onAuthStateChanged se encargará del resto cuando el usuario se haya autenticado.
      // Ya no necesitamos manejar la promesa de redirección.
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
