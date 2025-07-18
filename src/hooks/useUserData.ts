
'use client';

import { useMemo, useCallback } from 'react';
import { useDocument } from 'react-firebase-hooks/firestore';
import { doc, setDoc } from 'firebase/firestore';
import { useAuth, firestore } from '@/lib/firebase';

const USERS_COLLECTION = 'users';

export interface UserData {
    uid: string;
    email: string | null;
    displayName: string | null;
    photoURL: string | null;
    createdAt: Date;
    language: 'en' | 'es';
    contentMode: 'sfw' | 'nsfw';
    apiKey?: string; // Google AI API Key
    civitaiApiKey?: string; // Civitai API Key
    role?: 'user' | 'admin';
}

export function useUserData() {
    const { user, loading: authLoading } = useAuth();

    const userDocRef = useMemo(() => {
        if (!user || !firestore) return null;
        return doc(firestore, USERS_COLLECTION, user.uid);
    }, [user]);

    const [value, docLoading, error] = useDocument(userDocRef);

    const userData = useMemo(() => {
        if (!value) return null;
        return value.data() as UserData;
    }, [value]);

    const updateUserData = useCallback(async (data: Partial<Omit<UserData, 'uid' | 'createdAt'>>) => {
        if (!userDocRef) throw new Error("User not authenticated or firestore not available.");
        // Use setDoc with merge to update or create the document
        return setDoc(userDocRef, data, { merge: true });
    }, [userDocRef]);

    const loading = authLoading || (!!user && docLoading);

    return {
        userData,
        loading,
        error,
        updateUserData,
    };
}
