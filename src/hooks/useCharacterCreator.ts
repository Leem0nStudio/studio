
'use client';

import { useState, useMemo, useEffect } from 'react';
import type { CharacterConfiguration, Preset, CharacterOptions, DataPack } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { resolvePrompt } from '@/lib/prompt-resolver';
import yaml from 'js-yaml';

const PRESETS_STORAGE_KEY = 'character_presets';
const DATAPACKS_STORAGE_KEY = 'character_datapacks';

interface UseCharacterCreatorProps {
  baseCharacterOptions: CharacterOptions;
}

export function useCharacterCreator({ baseCharacterOptions }: UseCharacterCreatorProps) {
  const [config, setConfig] = useState<CharacterConfiguration>({});
  const [presets, setPresets] = useState<Preset[]>([]);
  const [dataPacks, setDataPacks] = useState<DataPack[]>([]);
  const [activeTab, setActiveTab] = useState('base');
  const [presetName, setPresetName] = useState('');
  const { toast } = useToast();

  useEffect(() => {
    try {
      const storedPresets = localStorage.getItem(PRESETS_STORAGE_KEY);
      if (storedPresets) {
        setPresets(JSON.parse(storedPresets));
      }
      const storedDataPacks = localStorage.getItem(DATAPACKS_STORAGE_KEY);
      if (storedDataPacks) {
        setDataPacks(JSON.parse(storedDataPacks));
      }
    } catch (error) {
      console.error("Failed to load data from localStorage", error);
      toast({ title: 'Error', description: 'Could not load data from your browser. It might be corrupted.', variant: 'destructive'});
      localStorage.removeItem(PRESETS_STORAGE_KEY);
      localStorage.removeItem(DATAPACKS_STORAGE_KEY);
      setPresets([]);
      setDataPacks([]);
    }
  }, [toast]);

  const handleOptionSelect = (category: string, value: string) => {
    setConfig((prev) => ({
      ...prev,
      [category]: value,
    }));
  };

  const handleSavePreset = () => {
    if (!presetName.trim()) {
      toast({ title: 'Error', description: 'Please enter a name for the preset.', variant: 'destructive' });
      return;
    }
    const newPreset: Preset = { name: presetName, config };
    const updatedPresets = [...presets, newPreset];
    setPresets(updatedPresets);
    localStorage.setItem(PRESETS_STORAGE_KEY, JSON.stringify(updatedPresets));
    toast({ title: 'Preset Saved!', description: `"${presetName}" has been saved.` });
    setPresetName('');
  };
  
  const handleLoadPreset = (presetToLoad: Preset) => {
    setConfig(presetToLoad.config);
    toast({ title: 'Preset Loaded!', description: `"${presetToLoad.name}" has been loaded.` });
  };

  const handleDeletePreset = (presetToDelete: Preset) => {
    const updatedPresets = presets.filter(p => p.name !== presetToDelete.name);
    setPresets(updatedPresets);
    localStorage.setItem(PRESETS_STORAGE_KEY, JSON.stringify(updatedPresets));
    toast({ title: 'Preset Deleted!', description: `"${presetToDelete.name}" has been deleted.` });
  };

  const currentCharacterOptions = useMemo(() => {
    if (activeTab === 'base') {
      return baseCharacterOptions;
    }
    const activePack = dataPacks.find(p => p.name === activeTab);
    if (activePack) {
      try {
        const options = yaml.load(activePack.yamlContent) as CharacterOptions;
        if (typeof options !== 'object' || options === null) {
          throw new Error("YAML content is not a valid object.");
        }
        return options;
      } catch (e) {
        console.error("Error parsing YAML from data pack:", e);
        toast({ title: 'Data Pack Error', description: `Could not load options for "${activeTab}". The YAML might be invalid.`, variant: 'destructive'});
        return {}; // Return empty options on error
      }
    }
    return baseCharacterOptions;
  }, [activeTab, dataPacks, baseCharacterOptions, toast]);

  const generatedPrompt = useMemo(() => {
    return resolvePrompt(config);
  }, [config]);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: 'Prompt Copied!' });
  };
  
  const handleRandomize = () => {
    const randomConfig: CharacterConfiguration = {};
    // Use a flat list of all available options for randomization across all tabs
    const allOptions: CharacterOptions = { ...baseCharacterOptions };
    dataPacks.forEach(pack => {
        try {
            const packOptions = yaml.load(pack.yamlContent) as CharacterOptions;
            if (typeof packOptions === 'object' && packOptions !== null) {
                Object.assign(allOptions, packOptions);
            }
        } catch {}
    });

    for (const category in allOptions) {
        const options = allOptions[category];
        if (options && Array.isArray(options) && options.length > 0) {
            const randomIndex = Math.floor(Math.random() * options.length);
            randomConfig[category] = options[randomIndex];
        }
    }
    setConfig(randomConfig);
    toast({ title: 'Character Randomized!' });
  };

  return {
    config,
    presets,
    dataPacks,
    activeTab,
    setActiveTab,
    presetName,
    setPresetName,
    handleOptionSelect,
    handleSavePreset,
    handleLoadPreset,
    handleDeletePreset,
    currentCharacterOptions,
    generatedPrompt,
    handleCopy,
    handleRandomize,
  };
}
