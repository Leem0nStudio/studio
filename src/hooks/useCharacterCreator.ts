
'use client';

import { useState, useMemo, useEffect, useCallback } from 'react';
import type { CharacterConfiguration, Preset, CharacterOptions, DataPack, GenderCharacterOptions, CategoryOptions } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { resolvePrompt } from '@/lib/prompt-resolver';
import yaml from 'js-yaml';
import { useSearchParams, useRouter } from 'next/navigation';

const PRESETS_STORAGE_KEY = 'character_presets';
const DATAPACKS_STORAGE_KEY = 'character_datapacks';
const MULTI_SELECT_CATEGORIES = ['Enhancer']; // Categories that allow multiple selections

interface UseCharacterCreatorProps {
  baseCharacterOptions: GenderCharacterOptions;
}

export function useCharacterCreator({ baseCharacterOptions }: UseCharacterCreatorProps) {
  const [config, setConfig] = useState<CharacterConfiguration>({ Gender: 'Female' });
  const [presets, setPresets] = useState<Preset[]>([]);
  const [dataPacks, setDataPacks] = useState<DataPack[]>([]);
  const [presetName, setPresetName] = useState('');
  const [characterImage, setCharacterImage] = useState<string | undefined>(undefined);
  const [seed, setSeed] = useState('');
  const { toast } = useToast();
  const searchParams = useSearchParams();
  const router = useRouter();

  const isCategoryMultiSelect = useCallback((category: string) => {
    return MULTI_SELECT_CATEGORIES.includes(category);
  }, []);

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
          const newPath = window.location.pathname;
          router.replace(newPath, { scroll: false });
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
  
  const getOptionsForCategory = useCallback((category: string): { options: CategoryOptions; packSources: Record<string, string> } => {
    const result: { options: CategoryOptions; packSources: Record<string, string> } = {
        options: {},
        packSources: {},
    };

    if (category === 'Gender') {
        result.options['Base'] = ['Female', 'Male', 'Non-binary'];
        result.options['Base'].forEach(opt => result.packSources[opt] = 'Base');
        return result;
    }

    // Process base options
    const commonOptions = baseCharacterOptions.Common[category];
    const maleOptions = baseCharacterOptions.Male[category];
    const femaleOptions = baseCharacterOptions.Female[category];
    
    let baseCombined = new Set<string>();
    if (commonOptions) commonOptions.forEach(o => baseCombined.add(o));

    if (selectedGender === 'Male' && maleOptions) maleOptions.forEach(o => baseCombined.add(o));
    else if (selectedGender === 'Female' && femaleOptions) femaleOptions.forEach(o => baseCombined.add(o));
    else if (!selectedGender || selectedGender === 'Non-binary') { // Mix all for non-binary/unset
        if (maleOptions) maleOptions.forEach(o => baseCombined.add(o));
        if (femaleOptions) femaleOptions.forEach(o => baseCombined.add(o));
    }
    
    const baseOptionsArray = Array.from(baseCombined);
    if (baseOptionsArray.length > 0) {
        result.options['Base'] = baseOptionsArray;
        baseOptionsArray.forEach(opt => {
            result.packSources[opt] = 'Base';
        });
    }

    // Process data packs
    dataPacks.forEach(pack => {
        if (pack.yamlContent) {
            try {
                const options = yaml.load(pack.yamlContent) as CharacterOptions;
                if (typeof options === 'object' && options !== null && options[category]) {
                    const packOptions = options[category];
                    result.options[pack.name] = packOptions;
                    packOptions.forEach(opt => {
                        result.packSources[opt] = pack.name;
                    });
                }
            } catch {}
        }
    });
    
    return result;

  }, [dataPacks, baseCharacterOptions, selectedGender]);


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
    const newConfig = { ...config };

    if (isCategoryMultiSelect(category)) {
      const currentValues = (newConfig[category] as string[] || []);
      if (currentValues.includes(value)) {
        // Remove if already selected
        newConfig[category] = currentValues.filter(v => v !== value);
      } else {
        // Add if not selected
        newConfig[category] = [...currentValues, value];
      }
    } else {
      // Single select logic
      newConfig[category] = value;
    }

    // Reset gender-specific options if gender changes
    if (category === 'Gender' && value !== config.Gender) {
        Object.keys(baseCharacterOptions.Male).forEach(key => delete newConfig[key]);
        Object.keys(baseCharacterOptions.Female).forEach(key => delete newConfig[key]);
    }
    setConfig(newConfig);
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
  
  const generatedPrompt = useMemo(() => {
    return resolvePrompt(config);
  }, [config]);

  const handleRandomize = (categoriesToRandomize: string[]) => {
    const randomConfig: CharacterConfiguration = { ...config }; 

    categoriesToRandomize.forEach(category => {
      // Skip multi-select for now, can be implemented later
      if (isCategoryMultiSelect(category)) return;

      if (category === 'Gender') { // Handle gender separately if needed
        const genders = ['Male', 'Female', 'Non-binary'];
        randomConfig['Gender'] = genders[Math.floor(Math.random() * genders.length)];
        return;
      }

      const { options } = getOptionsForCategory(category);
      const flattenedOptions = Object.values(options).flat();

      if (flattenedOptions.length > 0) {
        const randomIndex = Math.floor(Math.random() * (flattenedOptions.length + 1)); // +1 to include "None"
        randomConfig[category] = randomIndex === flattenedOptions.length ? ' ' : flattenedOptions[randomIndex];
      }
    });

    setConfig(randomConfig);

    toast({ title: 'Character Randomized!' });
  };

  return {
    config,
    presets,
    presetName,
    setPresetName,
    characterImage,
    handleImageUpload,
    handleOptionSelect,
    handleSavePreset,
    handleLoadPreset,
    generatedPrompt,
    handleRandomize,
    seed,
    setSeed,
    getOptionsForCategory,
    isCategoryMultiSelect
  };
}

    