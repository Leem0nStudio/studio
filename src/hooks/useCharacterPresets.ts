
import { useState, useEffect, useCallback } from 'react';
import type { Preset } from '@/lib/types';

const PRESETS_STORAGE_KEY = 'character_presets';

let memoryState: Preset[] = [];
const listeners: Set<(state: Preset[]) => void> = new Set();

const setState = (newState: Preset[] | ((prevState: Preset[]) => Preset[])) => {
    const nextState = typeof newState === 'function' ? newState(memoryState) : newState;
    if (nextState !== memoryState) {
        memoryState = nextState;
        listeners.forEach(listener => listener(memoryState));
    }
};

const saveStateToLocalStorage = () => {
    try {
        localStorage.setItem(PRESETS_STORAGE_KEY, JSON.stringify(memoryState));
    } catch (error) {
        console.error("Failed to save presets to localStorage", error);
    }
};

try {
    const storedPresets = localStorage.getItem(PRESETS_STORAGE_KEY);
    if (storedPresets) {
        memoryState = JSON.parse(storedPresets);
    }
} catch (error) {
    console.error("Failed to load presets from localStorage", error);
    memoryState = [];
}

const addPreset = (newPreset: Preset) => {
    setState(currentPresets => {
        const existingIndex = currentPresets.findIndex(p => p.name === newPreset.name);
        if (existingIndex > -1) {
            const updatedPresets = [...currentPresets];
            updatedPresets[existingIndex] = newPreset;
            return updatedPresets;
        } else {
            return [...currentPresets, newPreset];
        }
    });
    saveStateToLocalStorage();
};

const updatePreset = (updatedPreset: Preset, oldName?: string) => {
    setState(currentPresets => {
        const findName = oldName || updatedPreset.name;
        const existingIndex = currentPresets.findIndex(p => p.name === findName);
        if (existingIndex > -1) {
            const newPresets = [...currentPresets];
            newPresets[existingIndex] = updatedPreset;
            return newPresets;
        }
        return currentPresets; // Or handle as an error if the preset to update doesn't exist
    });
    saveStateToLocalStorage();
};


const deletePreset = (presetNameToDelete: string) => {
    setState(currentPresets => currentPresets.filter(p => p.name !== presetNameToDelete));
    saveStateToLocalStorage();
};

export function useCharacterPresets() {
    const [presets, setPresetsState] = useState(memoryState);

    useEffect(() => {
        listeners.add(setPresetsState);
        return () => {
            listeners.delete(setPresetsState);
        };
    }, []);

    return {
        presets,
        addPreset: useCallback(addPreset, []),
        updatePreset: useCallback(updatePreset, []),
        deletePreset: useCallback(deletePreset, []),
    };
}
