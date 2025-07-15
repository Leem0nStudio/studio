
'use client';

import { useState, useMemo, useEffect, useCallback } from 'react';
import type { CharacterConfiguration, Preset, CharacterOptions, DataPack, GenderCharacterOptions, CategoryOptions, CharacterImage } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { resolvePrompt } from '@/lib/prompt-resolver';
import yaml from 'js-yaml';
import { useSearchParams, useRouter } from 'next/navigation';

const PRESETS_STORAGE_KEY = 'character_presets';
const DATAPACKS_STORAGE_KEY = 'character_datapacks';
const CONTENT_MODE_KEY = 'content_mode';
const MULTI_SELECT_CATEGORIES = ['Enhancer'];

interface UseCharacterCreatorProps {
  sfwOptions: GenderCharacterOptions;
  nsfwOptions: GenderCharacterOptions;
  t: (key: string, options?: any) => string;
}

export function useCharacterCreator({ sfwOptions, nsfwOptions, t }: UseCharacterCreatorProps) {
  const [config, setConfig] = useState<CharacterConfiguration>({ Gender: 'Female' });
  const [presets, setPresets] = useState<Preset[]>([]);
  const [dataPacks, setDataPacks] = useState<DataPack[]>([]);
  const [presetName, setPresetName] = useState('');
  const [characterImage, setCharacterImage] = useState<CharacterImage | undefined>(undefined);
  const { toast } = useToast();
  const searchParams = useSearchParams();
  const router = useRouter();
  const [contentMode, setContentModeState] = useState<'sfw' | 'nsfw'>('sfw');
  const [seed, setSeed] = useState('');
  const [originalLoadedPreset, setOriginalLoadedPreset] = useState<Preset | null>(null);
  
  const isCategoryMultiSelect = useCallback((category: string) => {
    return MULTI_SELECT_CATEGORIES.includes(category);
  }, []);

  useEffect(() => {
    const savedMode = localStorage.getItem(CONTENT_MODE_KEY);
    if (savedMode === 'nsfw' || savedMode === 'sfw') {
      setContentModeState(savedMode);
    } else {
      localStorage.setItem(CONTENT_MODE_KEY, 'sfw');
      setContentModeState('sfw');
    }

    try {
      const storedPresets = localStorage.getItem(PRESETS_STORAGE_KEY);
      const loadedPresets = storedPresets ? JSON.parse(storedPresets) : [];
      setPresets(loadedPresets);

      const presetToLoadName = searchParams.get('load');
      if (presetToLoadName) {
        const presetToLoad = loadedPresets.find((p: Preset) => p.name === decodeURIComponent(presetToLoadName));
        if (presetToLoad) {
          const imageIndexToLoad = searchParams.get('imageIndex');
          const image = imageIndexToLoad !== null && presetToLoad.images ? presetToLoad.images[parseInt(imageIndexToLoad, 10)] : undefined;
          
          handleLoadPreset(presetToLoad, image, false);

          // Clean up URL params after loading
          const newUrl = new URL(window.location.href);
          newUrl.searchParams.delete('load');
          newUrl.searchParams.delete('imageIndex');
          router.replace(newUrl.toString(), { scroll: false });
        }
      }
    } catch (error) {
      console.error("Failed to load presets from localStorage", error);
      toast({ title: t('error'), description: t('toastLoadError'), variant: 'destructive'});
    }

    try {
      const storedDataPacks = localStorage.getItem(DATAPACKS_STORAGE_KEY);
      if (storedDataPacks) {
        setDataPacks(JSON.parse(storedDataPacks));
      }
    } catch (error) {
      console.error("Failed to load data packs from localStorage", error);
      toast({ title: t('error'), description: t('toastDataPackLoadError'), variant: 'destructive'});
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setContentMode = (mode: 'sfw' | 'nsfw') => {
      localStorage.setItem(CONTENT_MODE_KEY, mode);
      setContentModeState(mode);
      setConfig({ Gender: config.Gender || 'Female' });
  };

  const characterOptions = useMemo(() => {
    return contentMode === 'sfw' ? sfwOptions : nsfwOptions;
  }, [contentMode, sfwOptions, nsfwOptions]);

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

    const commonOptions = characterOptions.Common[category];
    const maleOptions = characterOptions.Male[category];
    const femaleOptions = characterOptions.Female[category];
    
    let baseCombined = new Set<string>();
    if (commonOptions) commonOptions.forEach(o => baseCombined.add(o));

    if (selectedGender === 'Male' && maleOptions) maleOptions.forEach(o => baseCombined.add(o));
    else if (selectedGender === 'Female' && femaleOptions) femaleOptions.forEach(o => baseCombined.add(o));
    else if (!selectedGender || selectedGender === 'Non-binary') { 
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

  }, [dataPacks, characterOptions, selectedGender]);

  const handleLoadPreset = (presetToLoad: Preset, imageToLoad?: CharacterImage, showToast = true) => {
    setPresetName(presetToLoad.name);
    setOriginalLoadedPreset(presetToLoad); // Track original preset
    if (imageToLoad) {
      setConfig(imageToLoad.config);
      setCharacterImage(imageToLoad);
      setSeed(imageToLoad.seed || '');
    } else {
      setConfig(presetToLoad.baseConfig);
      setCharacterImage(undefined);
      setSeed('');
    }

    if (showToast) {
        toast({ title: t('toastCharacterLoaded'), description: t('toastCharacterLoadedDesc', { name: presetToLoad.name }) });
    }
  };


  const handleOptionSelect = (category: string, value: string) => {
    const newConfig = { ...config };

    if (isCategoryMultiSelect(category)) {
      const currentValues = (newConfig[category] as string[] || []);
      if (currentValues.includes(value)) {
        newConfig[category] = currentValues.filter(v => v !== value);
      } else {
        newConfig[category] = [...currentValues, value];
      }
    } else {
      newConfig[category] = value;
    }

    if (category === 'Gender' && value !== config.Gender) {
        Object.keys(characterOptions.Male).forEach(key => delete newConfig[key]);
        Object.keys(characterOptions.Female).forEach(key => delete newConfig[key]);
    }
    setConfig(newConfig);
  };
  
  const handleImageUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const newUrl = e.target?.result as string;
      setCharacterImage({ url: newUrl, config: config, seed: seed });
      toast({ title: t('toastImageUploaded') });
    };
    reader.onerror = () => {
      toast({ title: t('error'), description: t('toastFileReadError'), variant: 'destructive' });
    }
    reader.readAsDataURL(file);
  };

  const handleSavePreset = () => {
    if (!presetName.trim()) {
      toast({ title: t('error'), description: t('toastNameCharacterError'), variant: 'destructive' });
      return;
    }

    let updatedPresets;
    const trimmedName = presetName.trim();

    // Use originalLoadedPreset's name to find the character, in case the name was changed.
    const findName = originalLoadedPreset ? originalLoadedPreset.name : trimmedName;
    const existingPresetIndex = presets.findIndex(p => p.name === findName);

    if (existingPresetIndex > -1) {
        // Update existing preset
        const updatedPreset = { ...presets[existingPresetIndex] };
        updatedPreset.name = trimmedName; // Update name to the new one
        updatedPreset.baseConfig = { ...updatedPreset.baseConfig, ...config };

        const imageToUpdate: CharacterImage = { 
            url: characterImage?.url || `https://placehold.co/400x400.png?text=${encodeURIComponent(trimmedName)}`,
            config,
            seed 
        };

        const existingImageIndex = updatedPreset.images.findIndex(img => img.url === characterImage?.url);

        if (characterImage && existingImageIndex > -1) {
            // Update existing image
            updatedPreset.images[existingImageIndex] = imageToUpdate;
        } else if (characterImage) {
            // This is a new image for an existing character, or replacing a placeholder
             const isPlaceholder = updatedPreset.images.length === 1 && updatedPreset.images[0].url.includes('placehold.co');
            if (isPlaceholder) {
                updatedPreset.images = [imageToUpdate];
            } else {
                updatedPreset.images.push(imageToUpdate);
            }
        }
        
        updatedPresets = [...presets];
        updatedPresets[existingPresetIndex] = updatedPreset;
    } else {
        // Create new preset
        const imageToSave: CharacterImage = characterImage ? 
          { ...characterImage, config, seed } : 
          { url: `https://placehold.co/400x400.png?text=${encodeURIComponent(trimmedName)}`, config, seed };

        const newPreset: Preset = {
            name: trimmedName,
            baseConfig: config,
            images: [imageToSave],
            story: ''
        };
        updatedPresets = [...presets, newPreset];
    }
    
    setPresets(updatedPresets);
    localStorage.setItem(PRESETS_STORAGE_KEY, JSON.stringify(updatedPresets));
    toast({ title: t('toastCharacterSaved'), description: t('toastCharacterSavedDesc', { name: trimmedName }) });
};
  
  const generatedPrompt = useMemo(() => {
    return resolvePrompt(config);
  }, [config]);

  const handleRandomize = (categoriesToRandomize: string[]) => {
    const randomConfig: CharacterConfiguration = { ...config }; 

    categoriesToRandomize.forEach(category => {
      if (isCategoryMultiSelect(category)) return;

      if (category === 'Gender') {
        const genders = ['Male', 'Female', 'Non-binary'];
        randomConfig['Gender'] = genders[Math.floor(Math.random() * genders.length)];
        return;
      }

      const { options } = getOptionsForCategory(category);
      const flattenedOptions = Object.values(options).flat();

      if (flattenedOptions.length > 0) {
        const randomIndex = Math.floor(Math.random() * (flattenedOptions.length + 1));
        randomConfig[category] = randomIndex === flattenedOptions.length ? ' ' : flattenedOptions[randomIndex];
      }
    });

    setConfig(randomConfig);

    toast({ title: t('toastCharacterRandomized') });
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
    isCategoryMultiSelect,
    contentMode,
    setContentMode,
  };
}
