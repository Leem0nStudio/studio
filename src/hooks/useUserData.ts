
'use client';

import { useMemo } from 'react';
import { useDocument } from 'react-firebase-hooks/firestore';
import { doc, setDoc } from 'firebase/firestore';
import { useAuth, firestore } from '@/lib/firebase';

const USERS_COLLECTION = 'users';

// Define admin UIDs in a constant for easy management.
// Replace these with the actual UIDs of your admin users.
const ADMIN_UIDS = ['YOUR_ADMIN_UID_HERE', 'ANOTHER_ADMIN_UID_HERE']; // Example UIDs

export interface UserData {
    uid: string;
    email: string | null;
    displayName: string | null;
    photoURL: string | null;
    createdAt: Date;
    language: 'en' | 'es';
    contentMode: 'sfw' | 'nsfw';
    apiKey?: string;
    role?: 'user' | 'admin';
}

export function useUserData() {
    const { user, loading: authLoading } = useAuth();

    const userDocRef = useMemo(() => {
        if (!user || !firestore) return undefined;
        return doc(firestore, USERS_COLLECTION, user.uid);
    }, [user]);

    const [value, docLoading, error] = useDocument(userDocRef, {
        snapshotListenOptions: { includeMetadataChanges: true },
    });

    const userData = useMemo(() => {
        if (!value) return null;
        return value.data() as UserData;
    }, [value]);

    const updateUserData = async (data: Partial<Omit<UserData, 'uid' | 'createdAt'>>) => {
        if (!userDocRef) throw new Error("User not authenticated or firestore not available.");
        // Use setDoc with merge to update or create the document
        return setDoc(userDocRef, data, { merge: true });
    };

    // The system is considered "loading" if auth is loading, OR if we have a user but their document reference or data isn't ready yet.
    const loading = authLoading || (!!user && (!userDocRef || docLoading));

    return {
        userData,
        loading,
        error,
        updateUserData,
    };
}
