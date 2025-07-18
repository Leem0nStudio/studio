
'use client';

import { useState, useCallback } from 'react';
import type { Preset } from '@/lib/types';
import { useAuth, firestore } from '@/lib/firebase';
import { collection, query, where, getDocs, onSnapshot } from 'firebase/firestore';
import { useEffect } from 'react';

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
            // Use onSnapshot for real-time updates
            const unsubscribe = onSnapshot(q, (querySnapshot) => {
                const data: Preset[] = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Preset));
                setPresets(data);
                setError(null);
                setLoading(false);
            }, (e) => {
                console.error("Error fetching presets with snapshot: ", e);
                setError(e);
                setLoading(false);
            });
            
            // Return the unsubscribe function to be called on cleanup
            return unsubscribe;

        } catch (e: any) {
            setError(e);
            setLoading(false);
        }
    }, [user]);

    // Use useEffect to manage the subscription
    useEffect(() => {
        if (user && !authLoading) {
            const unsubscribePromise = fetchPresets();
            return () => {
                unsubscribePromise?.then(unsub => unsub && unsub());
            }
        } else if (!authLoading) {
            // User is not logged in
            setPresets([]);
            setLoading(false);
        }
    }, [user, authLoading, fetchPresets]);


    const addPreset = async (newPreset: Omit<Preset, 'id' | 'userId'>): Promise<Preset> => {
        if (!user) throw new Error("User not authenticated");
        
        const token = await getIdToken();
        const response = await fetch('/api/presets', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(newPreset)
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to add preset');
        }
        
        // No need to call fetchPresets, onSnapshot will handle it
        return response.json();
    };

    const updatePreset = async (updatedPreset: Preset) => {
        if (!user) throw new Error("User not authenticated");
        if (!updatedPreset.id) throw new Error("Preset ID is missing");
        
         const token = await getIdToken();
         const response = await fetch('/api/presets', {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(updatedPreset)
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to update preset');
        }
        
        // No need to call fetchPresets, onSnapshot will handle it
    };

    const deletePreset = async (id: string) => {
        if (!user) throw new Error("User not authenticated");
        
        const token = await getIdToken();
        const response = await fetch('/api/presets', {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ id })
        });
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to delete preset');
        }
        
        // No need to call fetchPresets, onSnapshot will handle it
    };
    
    const combinedLoading = authLoading || loading;

    return { presets, setPresets, loading: combinedLoading, error, addPreset, updatePreset, deletePreset, fetchPresets };
}
