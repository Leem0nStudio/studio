
'use client';

import { useMemo } from 'react';
import type { Preset } from '@/lib/types';
import { useCollection } from 'react-firebase-hooks/firestore';
import { collection, addDoc, updateDoc, deleteDoc, doc, query, where } from 'firebase/firestore';
import { useAuth, firestore } from '@/lib/firebase.tsx';

const PRESETS_COLLECTION = 'presets';

/**
 * Manages character presets exclusively from Firestore. This hook is designed for an
 * online-only application architecture, ensuring all data is centralized.
 */
export function useCharacterPresets() {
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
        if (!firestore) throw new Error("Firestore is not configured.");
        if (!user) throw new Error("User not authenticated");
        return addDoc(collection(firestore, PRESETS_COLLECTION), {
            ...newPreset,
            userId: user.uid,
        });
    };

    const updatePreset = async (updatedPreset: Preset) => {
        if (!firestore) throw new Error("Firestore is not configured.");
        if (!user) throw new Error("User not authenticated");
        if (!updatedPreset.id) throw new Error("Preset ID is missing");
        const docRef = doc(firestore, PRESETS_COLLECTION, updatedPreset.id);
        const { id, ...dataToUpdate } = updatedPreset;
        return updateDoc(docRef, dataToUpdate);
    };

    const deletePreset = async (id: string) => {
        if (!firestore) throw new Error("Firestore is not configured.");
        if (!user) throw new Error("User not authenticated");
        const docRef = doc(firestore, PRESETS_COLLECTION, id);
        return deleteDoc(docRef);
    };

    const loading = authLoading || (!!user && collectionLoading);

    return { presets, loading, error, addPreset, updatePreset, deletePreset };
}
