
'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import type { DataPack } from '@/lib/types';
import { useCollection } from 'react-firebase-hooks/firestore';
import { collection, addDoc, deleteDoc, doc, query, where } from 'firebase/firestore';
import { useAuth, firestore, isFirebaseConfigured } from '@/lib/firebase.tsx';
import { isClient } from '@/lib/utils';

const DATAPACKS_COLLECTION = 'datapacks';
const LOCAL_DATAPACKS_KEY = 'datapacks';

function useLocalDataPacks() {
    const [dataPacks, setDataPacks] = useState<DataPack[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<Error | undefined>(undefined);

    useEffect(() => {
        if (!isClient()) return;
        try {
            const localData = localStorage.getItem(LOCAL_DATAPACKS_KEY);
            setDataPacks(localData ? JSON.parse(localData) : []);
        } catch (e) {
            setError(e as Error);
        } finally {
            setLoading(false);
        }
    }, []);

    const addDataPack = useCallback(async (newPack: Omit<DataPack, 'id' | 'userId'>) => {
        setDataPacks(prev => {
            const packWithId = { ...newPack, id: new Date().toISOString() };
            const updatedPacks = [...prev, packWithId];
            localStorage.setItem(LOCAL_DATAPACKS_KEY, JSON.stringify(updatedPacks));
            return updatedPacks;
        });
    }, []);

    const deleteDataPack = useCallback(async (id: string) => {
        setDataPacks(prev => {
            const updatedPacks = prev.filter(p => p.id !== id);
            localStorage.setItem(LOCAL_DATAPACKS_KEY, JSON.stringify(updatedPacks));
            return updatedPacks;
        });
    }, []);
    
    return { dataPacks, loading, error, addDataPack, deleteDataPack };
}

function useRemoteDataPacks() {
    const { user, loading: authLoading } = useAuth();
    
    const dataPacksQuery = useMemo(() => {
        if (!user || !firestore) return undefined;
        return query(collection(firestore, DATAPACKS_COLLECTION), where('userId', '==', user.uid));
    }, [user]);

    const [value, collectionLoading, error] = useCollection(dataPacksQuery);
    
    const dataPacks = useMemo(() => {
        if (!value) return [];
        return value.docs.map(doc => ({ id: doc.id, ...doc.data() } as DataPack));
    }, [value]);
    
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

export function useDataPacks() {
    if (isFirebaseConfigured) {
        // eslint-disable-next-line react-hooks/rules-of-hooks
        return useRemoteDataPacks();
    }
    // eslint-disable-next-line react-hooks/rules-of-hooks
    return useLocalDataPacks();
}
