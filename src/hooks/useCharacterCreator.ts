'use client';

import { useState, useMemo, useEffect } from 'react';
import type { CharacterConfiguration, Preset, CharacterOptions, DataPack, GenderCharacterOptions } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { resolvePrompt } from '@/lib/prompt-resolver';
import yaml from 'js-yaml';
import { useSearchParams } from 'next/navigation';

const PRESETS_STORAGE_KEY = 'character_presets';
const DATAPACKS_STORAGE_KEY = 'character_datapacks';

interface UseCharacterCreatorProps {
  baseCharacterOptions: GenderCharacterOptions;
}

export function useCharacterCreator({ baseCharacterOptions }: UseCharacterCreatorProps) {
  const [config, setConfig] = useState<CharacterConfiguration>({});
  const [presets, setPresets] = useState<Preset[]>([]);
  const [dataPacks, setDataPacks] = useState<DataPack[]>([]);
  const [activeTab, setActiveTab] = useState('base');
  const [presetName, setPresetName] = useState('');
  const [characterImage, setCharacterImage] = useState<string | undefined>(undefined);
  const [seed, setSeed] = useState('');
  const { toast } = useToast();
  const searchParams = useSearchParams();

  // Load presets, data packs, and character from URL search params on initial mount.
  useEffect(() => {
    // Load presets from local storage.
    try {
      const storedPresets = localStorage.getItem(PRESETS_STORAGE_KEY);
      const loadedPresets = storedPresets ? JSON.parse(storedPresets) : [];
      setPresets(loadedPresets);

      // Check for a 'load' parameter in the URL to load a specific preset.
      const presetToLoadName = searchParams.get('load');
      if (presetToLoadName) {
        const presetToLoad = loadedPresets.find((p: Preset) => p.name === decodeURIComponent(presetToLoadName));
        if (presetToLoad) {
          handleLoadPreset(presetToLoad, false); // Load without showing a toast.
          // Remove the 'load' param from URL to prevent re-loading on refresh.
          const newPath = window.location.pathname;
          window.history.replaceState({...window.history.state, as: newPath, url: newPath}, '', newPath);
        }
      }
    } catch (error) {
      console.error("Failed to load presets from localStorage", error);
      toast({ title: 'Error', description: 'Could not load characters.', variant: 'destructive'});
    }

    // Load data packs from local storage.
    try {
      const storedDataPacks = localStorage.getItem(DATAPACKS_STORAGE_KEY);
      if (storedDataPacks) {
        setDataPacks(JSON.parse(storedDataPacks));
      }
    } catch (error) {
      console.error("Failed to load data packs from localStorage", error);
      toast({ title: 'Error', description: 'Could not load data packs.', variant: 'destructive'});
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Empty dependency array ensures this runs only once on mount.

  const selectedGender = useMemo(() => config['Gender'], [config]);

  // This memoized value calculates the currently available character options
  // based on the active tab (either base options or from a data pack).
  const currentCharacterOptions = useMemo<CharacterOptions>(() => {
    if (activeTab === 'base') {
      const common = baseCharacterOptions.Common || {};
      let genderSpecific = {};
      if (selectedGender === 'Male') {
        genderSpecific = baseCharacterOptions.Male || {};
      } else if (selectedGender === 'Female') {
        genderSpecific = baseCharacterOptions.Female || {};
      } else { // Non-binary or unset gets both for max options
        genderSpecific = {...baseCharacterOptions.Male, ...baseCharacterOptions.Female};
      }
      return { ...common, ...genderSpecific };
    }
    
    const activePack = dataPacks.find(p => p.name === activeTab);
    if (activePack && activePack.yamlContent) {
      try {
        const options = yaml.load(activePack.yamlContent) as CharacterOptions;
        // Ensure the loaded YAML is a valid object.
        if (typeof options === 'object' && options !== null) {
          return options;
        }
      } catch (e) {
        console.error("Error parsing YAML from data pack:", e);
        // Do not toast here to avoid re-render loops
      }
    }
    return {}; // Return empty options if pack is invalid or not found.
  }, [activeTab, dataPacks, baseCharacterOptions, selectedGender]);

  const handleLoadPreset = (presetToLoad: Preset, showToast = true) => {
    setConfig(presetToLoad.config);
    setCharacterImage(presetToLoad.image);
    setPresetName(presetToLoad.name);
    setSeed(presetToLoad.seed || '');
    if (showToast) {
        toast({ title: 'Character Loaded!', description: `"${presetToLoad.name}" has been loaded.` });
    }
  };

  const handleOptionSelect = (category: string, value: string) => {
    setConfig((prev) => ({ ...prev, [category]: value }));
  };
  
  const handleImageUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      setCharacterImage(e.target?.result as string);
      toast({ title: 'Image Loaded!' });
    };
    reader.onerror = () => {
      toast({ title: 'Error!', description: 'Failed to read the file.', variant: 'destructive' });
    }
    reader.readAsDataURL(file);
  };

  const handleSavePreset = () => {
    if (!presetName.trim()) {
      toast({ title: 'Error', description: 'Please enter a name for the preset.', variant: 'destructive' });
      return;
    }
    const existingPreset = presets.find(p => p.name === presetName);
    const newPreset: Preset = { 
        name: presetName, 
        config, 
        image: characterImage, 
        story: existingPreset?.story || '',
        seed: seed,
    };
    const updatedPresets = [...presets.filter(p => p.name !== presetName), newPreset];
    setPresets(updatedPresets);
    localStorage.setItem(PRESETS_STORAGE_KEY, JSON.stringify(updatedPresets));
    toast({ title: 'Character Saved!', description: `"${presetName}" has been saved.` });
  };
  
  // This memoized value generates the final character prompt based on the current configuration.
  const generatedPrompt = useMemo(() => {
    return resolvePrompt(config);
  }, [config]);

  // This function randomizes the character's configuration.
  const handleRandomize = () => {
    const randomConfig: CharacterConfiguration = {};
    
    // Pick a random gender first to guide the randomization
    const genders = ['Male', 'Female'];
    const randomGender = genders[Math.floor(Math.random() * genders.length)];
    randomConfig['Gender'] = randomGender;

    const optionsToUse: CharacterOptions = {
      ...baseCharacterOptions.Common,
      ...(randomGender === 'Male' ? baseCharacterOptions.Male : baseCharacterOptions.Female),
    };

    // Combine with datapacks for full randomization
    dataPacks.forEach(pack => {
        try {
            if (pack.yamlContent) {
              const packOptions = yaml.load(pack.yamlContent) as CharacterOptions;
              if (typeof packOptions === 'object' && packOptions !== null) {
                  Object.assign(optionsToUse, packOptions);
              }
            }
        } catch {}
    });

    for (const category in optionsToUse) {
        const options = optionsToUse[category];
        if (options && Array.isArray(options) && options.length > 0) {
            const randomIndex = Math.floor(Math.random() * options.length);
            randomConfig[category] = options[randomIndex];
        }
    }
    setConfig(randomConfig);
    setCharacterImage(undefined);
    setPresetName('');
    setSeed('');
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
    characterImage,
    handleImageUpload,
    handleOptionSelect,
    handleSavePreset,
    handleLoadPreset,
    currentCharacterOptions,
    generatedPrompt,
    handleRandomize,
    seed,
    setSeed,
    selectedGender,
  };
}
