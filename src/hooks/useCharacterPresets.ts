
'use client';

import { useState, useEffect, useCallback } from 'react';
import type { Preset } from '@/lib/types';
import { useAuth } from '@/lib/firebase.tsx';

/**
 * Manages character presets by fetching from and manipulating data via a dedicated API route.
 * This hook now manages local state which can be hydrated by server components.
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
        setLoading(true);
        try {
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
        } finally {
            setLoading(false);
        }
    };

    const updatePreset = async (updatedPreset: Preset) => {
        if (!user) throw new Error("User not authenticated");
        if (!updatedPreset.id) throw new Error("Preset ID is missing");
        setLoading(true);
        try {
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
        } finally {
            setLoading(false);
        }
    };

    const deletePreset = async (id: string) => {
        if (!user) throw new Error("User not authenticated");
        setLoading(true);
        try {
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
        } finally {
            setLoading(false);
        }
    };
    
    // The hook is considered loading if auth is loading or if we are actively fetching presets.
    const combinedLoading = authLoading || loading;

    return { presets, setPresets, loading: combinedLoading, error, addPreset, updatePreset, deletePreset, fetchPresets };
}
