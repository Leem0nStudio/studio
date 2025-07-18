
'use client';

import { useState, useEffect, useCallback } from 'react';
import type { Preset } from '@/lib/types';
import { useAuth } from '@/lib/firebase';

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
        if (!user) {
            setPresets([]);
            setLoading(false);
            return;
        }
        setLoading(true);
        try {
            const token = await getIdToken();
            const response = await fetch('/api/presets', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Failed to fetch presets');
            }
            const data: Preset[] = await response.json();
            setPresets(data);
        } catch (e: any) {
            setError(e);
        } finally {
            setLoading(false);
        }
    }, [user, getIdToken]);


    const addPreset = async (newPreset: Omit<Preset, 'id' | 'userId'>) => {
        if (!user) throw new Error("User not authenticated");
        
        const token = await getIdToken();
        const response = await fetch('/api/presets', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify(newPreset)
        });
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to add preset');
        }
        await fetchPresets(); 
        return await response.json();
    };

    const updatePreset = async (updatedPreset: Preset) => {
        if (!user) throw new Error("User not authenticated");
        if (!updatedPreset.id) throw new Error("Preset ID is missing");
        
        const token = await getIdToken();
        const response = await fetch('/api/presets', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify(updatedPreset)
        });
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to update preset');
        }
        await fetchPresets(); 
    };

    const deletePreset = async (id: string) => {
        if (!user) throw new Error("User not authenticated");
        
        const token = await getIdToken();
        const response = await fetch('/api/presets', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify({ id })
        });
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to delete preset');
        }
        await fetchPresets();
    };
    
    const combinedLoading = authLoading || loading;

    return { presets, setPresets, loading: combinedLoading, error, addPreset, updatePreset, deletePreset, fetchPresets };
}
