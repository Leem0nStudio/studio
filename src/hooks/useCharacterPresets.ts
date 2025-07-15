
'use client';

import { useMemo, useState, useEffect, useCallback } from 'react';
import type { Preset } from '@/lib/types';
import { useCollection } from 'react-firebase-hooks/firestore';
import { collection, addDoc, updateDoc, deleteDoc, doc, query, where } from 'firebase/firestore';
import { useAuth, firestore, isFirebaseConfigured } from '@/lib/firebase.tsx';
import { isClient } from '@/lib/utils';

const PRESETS_COLLECTION = 'presets';
const LOCAL_PRESETS_KEY = 'presets';


function useLocalCharacterPresets() {
    const [presets, setPresets] = useState<Preset[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<Error | undefined>(undefined);

    useEffect(() => {
        if (!isClient()) return;
        try {
            const localData = localStorage.getItem(LOCAL_PRESETS_KEY);
            setPresets(localData ? JSON.parse(localData) : []);
        } catch (e) {
            setError(e as Error);
        } finally {
            setLoading(false);
        }
    }, []);
    
    const updateLocalStorage = (updatedPresets: Preset[]) => {
        localStorage.setItem(LOCAL_PRESETS_KEY, JSON.stringify(updatedPresets));
        setPresets(updatedPresets);
    };

    const addPreset = useCallback(async (newPreset: Omit<Preset, 'id' | 'userId'>) => {
        setPresets(prev => {
            const presetWithId = { ...newPreset, id: new Date().toISOString() };
            const updatedPresets = [...prev, presetWithId];
            localStorage.setItem(LOCAL_PRESETS_KEY, JSON.stringify(updatedPresets));
            return updatedPresets;
        });
    }, []);

    const updatePreset = useCallback(async (updatedPreset: Preset) => {
        setPresets(prev => {
            const updatedPresets = prev.map(p => p.id === updatedPreset.id ? updatedPreset : p);
            localStorage.setItem(LOCAL_PRESETS_KEY, JSON.stringify(updatedPresets));
            return updatedPresets;
        });
    }, []);

    const deletePreset = useCallback(async (id: string) => {
        setPresets(prev => {
            const updatedPresets = prev.filter(p => p.id !== id);
            localStorage.setItem(LOCAL_PRESETS_KEY, JSON.stringify(updatedPresets));
            return updatedPresets;
        });
    }, []);

    return { presets, loading, error, addPreset, updatePreset, deletePreset };
}


function useRemoteCharacterPresets() {
    const { user, loading: authLoading } = useAuth();

    const presetsQuery = useMemo(() => {
        if (!user || !firestore) return undefined;
        return query(collection(firestore, PRESETS_COLLECTION), where('userId', '==', user.uid));
    }, [user]);

    const [value, collectionLoading, error] = useCollection(presetsQuery);
    
    const presets = useMemo(() => {
        if (!value) return [];
        return value.docs.map(doc => ({ id: doc.id, ...doc.data() } as Preset));
    }, [value]);

    const addPreset = async (newPreset: Omit<Preset, 'id' | 'userId'>) => {
        if (!user || !firestore) throw new Error("User not authenticated");
        return addDoc(collection(firestore, PRESETS_COLLECTION), {
            ...newPreset,
            userId: user.uid,
        });
    };

    const updatePreset = async (updatedPreset: Preset) => {
        if (!user || !firestore) throw new Error("User not authenticated");
        if (!updatedPreset.id) throw new Error("Preset ID is missing");
        const docRef = doc(firestore, PRESETS_COLLECTION, updatedPreset.id);
        const { id, ...dataToUpdate } = updatedPreset;
        return updateDoc(docRef, dataToUpdate);
    };

    const deletePreset = async (id: string) => {
        if (!user || !firestore) throw new Error("User not authenticated");
        const docRef = doc(firestore, PRESETS_COLLECTION, id);
        return deleteDoc(docRef);
    };

    const loading = authLoading || (!!user && collectionLoading);

    return { presets, loading, error, addPreset, updatePreset, deletePreset };
}

export function useCharacterPresets() {
    if (isFirebaseConfigured) {
        // eslint-disable-next-line react-hooks/rules-of-hooks
        return useRemoteCharacterPresets();
    }
    // eslint-disable-next-line react-hooks/rules-of-hooks
    return useLocalCharacterPresets();
}
