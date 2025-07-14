'use client';

import { useState, useMemo, useEffect, useCallback } from 'react';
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
  const [presetName, setPresetName] = useState('');
  const [characterImage, setCharacterImage] = useState<string | undefined>(undefined);
  const [seed, setSeed] = useState('');
  const { toast } = useToast();
  const searchParams = useSearchParams();
  const [lockedCategories, setLockedCategories] = useState<string[]>([]);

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

  const allCharacterOptions = useMemo<CharacterOptions>(() => {
    const common = baseCharacterOptions.Common || {};
    let genderSpecific = {};
    if (selectedGender === 'Male') {
      genderSpecific = baseCharacterOptions.Male || {};
    } else if (selectedGender === 'Female') {
      genderSpecific = baseCharacterOptions.Female || {};
    } else { // Non-binary or unset gets both for max options
      genderSpecific = {...baseCharacterOptions.Male, ...baseCharacterOptions.Female};
    }
    
    const combinedBaseOptions = { ...common, ...genderSpecific };

    const dataPackOptions = dataPacks.reduce((acc, pack) => {
        if (pack.yamlContent) {
            try {
                const options = yaml.load(pack.yamlContent) as CharacterOptions;
                if (typeof options === 'object' && options !== null) {
                    return { ...acc, ...options };
                }
            } catch (e) {
                console.error(`Error parsing YAML from data pack "${pack.name}":`, e);
            }
        }
        return acc;
    }, {});

    return { ...combinedBaseOptions, ...dataPackOptions };
  }, [baseCharacterOptions, dataPacks, selectedGender]);
  
  const allCategories = useMemo(() => {
    const baseCats = Object.keys(baseCharacterOptions.Common)
        .concat(Object.keys(baseCharacterOptions.Male))
        .concat(Object.keys(baseCharacterOptions.Female));
    
    const packCats = dataPacks.flatMap(pack => {
        try {
            const opts = yaml.load(pack.yamlContent) as CharacterOptions;
            return typeof opts === 'object' && opts !== null ? Object.keys(opts) : [];
        } catch {
            return [];
        }
    });

    return ['Gender', ...Array.from(new Set(baseCats.concat(packCats)))];
  }, [baseCharacterOptions, dataPacks]);


  const getOptionsForCategory = useCallback((category: string) => {
    // Find in data packs first
    for (const pack of dataPacks) {
        if (pack.yamlContent) {
            try {
                const options = yaml.load(pack.yamlContent) as CharacterOptions;
                if (typeof options === 'object' && options !== null && options[category]) {
                    return { packName: pack.name, options: options[category] };
                }
            } catch {}
        }
    }

    // Fallback to base options
    const commonOptions = baseCharacterOptions.Common[category];
    const maleOptions = baseCharacterOptions.Male[category];
    const femaleOptions = baseCharacterOptions.Female[category];
    
    let combined = new Set<string>();
    if(commonOptions) commonOptions.forEach(o => combined.add(o));

    if (selectedGender === 'Male' && maleOptions) maleOptions.forEach(o => combined.add(o));
    else if (selectedGender === 'Female' && femaleOptions) femaleOptions.forEach(o => combined.add(o));
    else if (selectedGender === 'Non-binary' || !selectedGender) { // Mix all for non-binary/unset
       if (maleOptions) maleOptions.forEach(o => combined.add(o));
       if (femaleOptions) femaleOptions.forEach(o => combined.add(o));
    }
    
    return { packName: 'base', options: Array.from(combined) };

  }, [dataPacks, baseCharacterOptions, selectedGender]);

  const handleLoadPreset = (presetToLoad: Preset, showToast = true) => {
    setConfig(presetToLoad.config);
    setCharacterImage(presetToLoad.image);
    setPresetName(presetToLoad.name);
    setSeed(presetToLoad.seed || '');
    setLockedCategories([]);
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
  
  const generatedPrompt = useMemo(() => {
    return resolvePrompt(config);
  }, [config]);

  const handleRandomize = () => {
    const randomConfig: CharacterConfiguration = { ...config }; // Start with current config to respect locks
    
    const genderToRandomize = !lockedCategories.includes('Gender') 
        ? ['Male', 'Female'][Math.floor(Math.random() * 2)] 
        : selectedGender;
    
    if (!lockedCategories.includes('Gender')) {
        randomConfig['Gender'] = genderToRandomize;
    }

    const optionsToUse: CharacterOptions = {
      ...baseCharacterOptions.Common,
      ...(genderToRandomize === 'Male' ? baseCharacterOptions.Male : baseCharacterOptions.Female),
    };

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
        if (!lockedCategories.includes(category)) { // Only randomize if not locked
            const options = optionsToUse[category];
            if (options && Array.isArray(options) && options.length > 0) {
                const randomIndex = Math.floor(Math.random() * (options.length + 1)); // +1 to include "None"
                randomConfig[category] = randomIndex === options.length ? ' ' : options[randomIndex];
            }
        }
    }
    setConfig(randomConfig);

    if (!lockedCategories.includes('Image')) {
        setCharacterImage(undefined);
    }
    if (!lockedCategories.includes('Name')) {
        setPresetName('');
    }
    if (!lockedCategories.includes('Seed')) {
        setSeed('');
    }

    toast({ title: 'Character Randomized!' });
  };
  
  const toggleLockCategory = (category: string) => {
    setLockedCategories(prev => 
        prev.includes(category) 
            ? prev.filter(c => c !== category) 
            : [...prev, category]
    );
  };

  return {
    config,
    presets,
    dataPacks,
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
    selectedGender,
    allCategories,
    getOptionsForCategory,
    lockedCategories,
    toggleLockCategory,
  };
}
