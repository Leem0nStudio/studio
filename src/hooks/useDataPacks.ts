
'use client';

import { useMemo } from 'react';
import type { DataPack } from '@/lib/types';
import { useCollection } from 'react-firebase-hooks/firestore';
import { collection, addDoc, deleteDoc, doc, query, where } from 'firebase/firestore';
import { useAuth, firestore } from '@/lib/firebase.tsx';

const DATAPACKS_COLLECTION = 'datapacks';

/**
 * Manages data packs exclusively from Firestore. This hook is designed for an
 * online-only application architecture, ensuring all data is centralized.
 * In the future, this can be adapted for admin vs. user roles.
 */
export function useDataPacks() {
    const { user, loading: authLoading } = useAuth();
    
    const dataPacksQuery = useMemo(() => {
        // This currently fetches per-user, but could be adapted to fetch global packs.
        if (!user || !firestore) return undefined;
        return query(collection(firestore, DATAPACKS_COLLECTION), where('userId', '==', user.uid));
    }, [user]);

    const [value, collectionLoading, error] = useCollection(dataPacksQuery);
    
    const dataPacks = useMemo(() => {
        if (!value) return [];
        return value.docs.map(doc => ({ id: doc.id, ...doc.data() } as DataPack));
    }, [value]);
    
    // Note: These functions are for user-specific data packs.
    // For an admin-managed store, you'd use a separate admin interface.
    const addDataPack = async (newPack: Omit<DataPack, 'id' | 'userId'>) => {
        if (!user || !firestore) throw new Error("User not authenticated");
        return addDoc(collection(firestore, DATAPACKS_COLLECTION), {
            ...newPack,
            userId: user.uid,
        });
    };

    const deleteDataPack = async (id: string) => {
        if (!user || !firestore) throw new Error("User not authenticated");
        const docRef = doc(firestore, DATAPACKS_COLLECTION, id);
        return deleteDoc(docRef);
    };

    const loading = authLoading || (!!user && collectionLoading);

    return { dataPacks, loading, error, addDataPack, deleteDataPack };
}
