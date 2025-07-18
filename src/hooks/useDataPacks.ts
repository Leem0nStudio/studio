
'use client';

import { useState, useMemo, useCallback } from 'react';
import type { DataPack } from '@/lib/types';
import { useAuth, firestore } from '@/lib/firebase';
import { useCollection } from 'react-firebase-hooks/firestore';
import { collection, query, where, addDoc, deleteDoc, doc } from 'firebase/firestore';


const DATAPACKS_COLLECTION = 'datapacks';

export function useDataPacks() {
    const { user, loading: authLoading } = useAuth();

    const dataPacksQuery = useMemo(() => {
        if (!user || !firestore) return null;
        return query(collection(firestore, DATAPACKS_COLLECTION), where('userId', '==', user.uid));
    }, [user]);

    const [snapshot, loading, error] = useCollection(dataPacksQuery);

    const dataPacks = useMemo(() => {
        if (!snapshot) return [];
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as DataPack));
    }, [snapshot]);

    const addDataPack = useCallback(async (newPack: Omit<DataPack, 'id' | 'userId'>) => {
        if (!user || !firestore) {
            throw new Error("You must be logged in to do that.");
        }
        await addDoc(collection(firestore, DATAPACKS_COLLECTION), {
            ...newPack,
            userId: user.uid,
        });
    }, [user]);

    const deleteDataPack = useCallback(async (id: string) => {
        if (!user || !firestore) {
            throw new Error("You must be logged in to do that.");
        }
        await deleteDoc(doc(firestore, DATAPACKS_COLLECTION, id));
    }, [user]);

    return {
        dataPacks,
        loading: authLoading || loading,
        error,
        addDataPack,
        deleteDataPack
    };
}
