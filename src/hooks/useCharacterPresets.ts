
'use client';

import { useState, useEffect, useCallback } from 'react';
import type { Preset } from '@/lib/types';
import { useAuth } from '@/lib/firebase.tsx';

/**
 * Manages character presets by fetching from and manipulating data via a dedicated API route.
 * This hook replaces the direct Firestore interaction on the client.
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

    useEffect(() => {
        // Fetch presets only when auth state is resolved and user is present.
        if (!authLoading && user) {
            fetchPresets();
        } else if (!authLoading && !user) {
            // If auth is resolved and there's no user, stop loading.
            setLoading(false);
            setPresets([]);
        }
    }, [authLoading, user, fetchPresets]);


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
        await fetchPresets(); // Re-fetch to update the list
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
        await fetchPresets(); // Re-fetch to update the list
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
        await fetchPresets(); // Re-fetch to update the list
    };

    return { presets, loading: authLoading || loading, error, addPreset, updatePreset, deletePreset };
}
