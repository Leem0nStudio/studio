
import { useState, useEffect, useCallback } from 'react';
import type { DataPack } from '@/lib/types';

const DATAPACKS_STORAGE_KEY = 'character_datapacks';

// This is a simple in-memory store with listeners, similar to zustand or redux but much simpler.
// This prevents race conditions where different components have stale data from localStorage.
let memoryState: DataPack[] = [];
const listeners: Set<(state: DataPack[]) => void> = new Set();

// Function to update the state and notify all listeners
const setState = (newState: DataPack[] | ((prevState: DataPack[]) => DataPack[])) => {
    const nextState = typeof newState === 'function' ? newState(memoryState) : newState;
    if (nextState !== memoryState) {
        memoryState = nextState;
        listeners.forEach(listener => listener(memoryState));
    }
};

// Function to save the current state to localStorage
const saveState = () => {
    try {
        localStorage.setItem(DATAPACKS_STORAGE_KEY, JSON.stringify(memoryState));
    } catch (error) {
        console.error("Failed to save data packs to localStorage", error);
    }
};

// Load the initial state from localStorage only once when the module is first loaded.
try {
    const storedPacks = localStorage.getItem(DATAPACKS_STORAGE_KEY);
    if (storedPacks) {
        memoryState = JSON.parse(storedPacks);
    }
} catch (error) {
    console.error("Failed to load data packs from localStorage", error);
    memoryState = [];
}

// Exported actions that components can use to manipulate the state
const addDataPack = (newPack: DataPack) => {
    setState(currentPacks => [...currentPacks, newPack]);
    saveState();
};

const deleteDataPack = (packNameToDelete: string) => {
    setState(currentPacks => currentPacks.filter(p => p.name !== packNameToDelete));
    saveState();
};

export function useDataPacks() {
    const [dataPacks, setDataPacksState] = useState(memoryState);

    useEffect(() => {
        // When a component mounts, it subscribes to the store
        listeners.add(setDataPacksState);
        // When it unmounts, it unsubscribes
        return () => {
            listeners.delete(setDataPacksState);
        };
    }, []);

    return {
        dataPacks,
        addDataPack: useCallback(addDataPack, []),
        deleteDataPack: useCallback(deleteDataPack, []),
    };
}
