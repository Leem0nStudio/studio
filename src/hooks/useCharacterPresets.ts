
'use client';

import { useState, useEffect, useCallback } from 'react';
import type { Preset } from '@/lib/types';
import { useAuth, firestore } from '@/lib/firebase';
import { collection, query, where, getDocs, addDoc, doc, updateDoc, deleteDoc } from 'firebase/firestore';

const PRESETS_COLLECTION = 'presets';

/**
 * Manages character presets by fetching from and manipulating data via a dedicated API route.
 * This hook handles the client-side state for presets.
 */
export function useCharacterPresets() {
    const { user, loading: authLoading, getIdToken } = useAuth();
    const [presets, setPresets] = useState<Preset[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);

    const fetchPresets = useCallback(async () => {
        if (!user || !firestore) {
            setPresets([]);
            setLoading(false);
            return;
        }
        setLoading(true);
        try {
            const q = query(collection(firestore, PRESETS_COLLECTION), where('userId', '==', user.uid));
            const querySnapshot = await getDocs(q);
            const data: Preset[] = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Preset));
            setPresets(data);
        } catch (e: any) {
            setError(e);
        } finally {
            setLoading(false);
        }
    }, [user]);


    const addPreset = async (newPreset: Omit<Preset, 'id' | 'userId'>) => {
        if (!user || !firestore) throw new Error("User not authenticated");
        
        const presetData = { ...newPreset, userId: user.uid };
        const docRef = await addDoc(collection(firestore, PRESETS_COLLECTION), presetData);
        await fetchPresets(); 
        return { id: docRef.id, ...presetData };
    };

    const updatePreset = async (updatedPreset: Preset) => {
        if (!user || !firestore) throw new Error("User not authenticated");
        if (!updatedPreset.id) throw new Error("Preset ID is missing");
        
        const { id, ...dataToUpdate } = updatedPreset;
        const docRef = doc(firestore, PRESETS_COLLECTION, id);

        // Optional: Add a security check here if needed, though Firestore rules should handle it.
        
        await updateDoc(docRef, dataToUpdate);
        await fetchPresets(); 
    };

    const deletePreset = async (id: string) => {
        if (!user || !firestore) throw new Error("User not authenticated");
        
        const docRef = doc(firestore, PRESETS_COLLECTION, id);
        await deleteDoc(docRef);
        await fetchPresets();
    };
    
    const combinedLoading = authLoading || loading;

    return { presets, setPresets, loading: combinedLoading, error, addPreset, updatePreset, deletePreset, fetchPresets };
}
