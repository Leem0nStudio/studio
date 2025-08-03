
'use client';

import { useState, useMemo, useEffect, useCallback } from 'react';
import type { CharacterConfiguration, Preset, CharacterOptions, GenderCharacterOptions, CharacterImage, DataPack, CategoryOptions } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { resolvePrompt } from '@/lib/prompt-resolver';
import yaml from 'js-yaml';
import { useSearchParams, useRouter } from 'next/navigation';
import { useUserData } from './useUserData';
import { useProStatus } from './useProStatus';

const MULTI_SELECT_CATEGORIES = ['Enhancer'];

interface UseCharacterCreatorProps {
  sfwOptions: GenderCharacterOptions;
  nsfwOptions: GenderCharacterOptions;
  t: (key: string, options?: any) => string;
  presets: Preset[];
  addPreset: (preset: Omit<Preset, 'id' | 'userId'>) => Promise<any>;
  updatePreset: (preset: Preset) => Promise<any>;
  dataPacks: DataPack[];
}

export function useCharacterCreator({ sfwOptions, nsfwOptions, t, presets, addPreset, updatePreset, dataPacks }: UseCharacterCreatorProps) {
  const [config, setConfig] = useState<CharacterConfiguration>({ Gender: 'Female' });
  const [presetName, setPresetName] = useState('');
  const [characterImage, setCharacterImage] = useState<CharacterImage | undefined>(undefined);
  const { toast } = useToast();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { userData, updateUserData } = useUserData();
  const [seed, setSeed] = useState('');
  const [collection, setCollection] = useState('');
  const [originalLoadedPreset, setOriginalLoadedPreset] = useState<Preset | null>(null);
  const { isPro } = useProStatus();
  
  const contentMode = useMemo(() => userData?.contentMode || 'sfw', [userData]);
  
  const isCategoryMultiSelect = useCallback((category: string) => {
    return MULTI_SELECT_CATEGORIES.includes(category);
  }, []);

  useEffect(() => {
    if (!presets) return;

    const presetToLoadId = searchParams.get('load');
    if (presetToLoadId) {
      const presetToLoad = presets.find((p: Preset) => p.id === decodeURIComponent(presetToLoadId));
      if (presetToLoad) {
        const imageIndexToLoad = searchParams.get('imageIndex');
        const image = imageIndexToLoad !== null && presetToLoad.images ? presetToLoad.images[parseInt(imageIndexToLoad, 10)] : undefined;
        
        loadPresetForEditing(presetToLoad, image, false);

        const newUrl = new URL(window.location.href);
        newUrl.searchParams.delete('load');
        newUrl.searchParams.delete('imageIndex');
        router.replace(newUrl.toString(), { scroll: false });
      }
    }
  // We only want to run this when presets have loaded.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [presets]);

  const setContentMode = (mode: 'sfw' | 'nsfw') => {
      updateUserData({ contentMode: mode });
      // When switching modes, clear any selections that are no longer valid.
      const currentOptions = mode === 'sfw' ? sfwOptions : nsfwOptions;
      const newConfig: CharacterConfiguration = {...config};
      Object.keys(newConfig).forEach(category => {
          if (category === 'Gender') return;

          const selections = Array.isArray(newConfig[category]) ? newConfig[category] as string[] : [newConfig[category] as string];
          
          const validSelections = selections.filter(selection => {
              if (!selection || selection.trim() === '') return true; // Keep "None" selection

              const allOptionsForCategory = new Set([
                  ...(currentOptions.Common[category] || []),
                  ...(currentOptions.Male[category] || []),
                  ...(currentOptions.Female[category] || []),
              ]);
              return allOptionsForCategory.has(selection);
          });
          
          if (Array.isArray(newConfig[category])) {
              newConfig[category] = validSelections;
          } else {
              newConfig[category] = validSelections.length > 0 ? validSelections[0] : ' ';
          }
      });
      setConfig(newConfig);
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
        if (pack.type === 'premium' && !isPro) {
            // If pack is premium and user is not pro, add pack name with empty options
            // to show it as disabled in the UI.
            if (!result.options[pack.name]) {
              result.options[pack.name] = [];
            }
            return;
        }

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

  }, [dataPacks, characterOptions, selectedGender, isPro]);

  const loadPresetForEditing = (presetToLoad: Preset, imageToLoad?: CharacterImage, showToast = true) => {
    setPresetName(presetToLoad.name);
    setCollection(presetToLoad.collection || '');
    setOriginalLoadedPreset(presetToLoad); 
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
      toast({ title: t('toastImageUploaded', { _default: 'Image Uploaded!'}) });
    };
    reader.onerror = () => {
      toast({ title: t('error'), description: t('toastFileReadError'), variant: 'destructive' });
    }
    reader.readAsDataURL(file);
  };

  const savePreset = async (finalPrompt?: string) => {
    if (!presetName.trim()) {
        toast({ title: t('error'), description: t('toastNameCharacterError'), variant: 'destructive' });
        return;
    }

    const trimmedName = presetName.trim();
    
    const imageToSave: CharacterImage = { 
        url: characterImage?.url || `https://placehold.co/400x500.png?text=${encodeURIComponent(trimmedName)}`,
        config,
        seed,
        generationParams: {
          prompt: finalPrompt || resolvePrompt(config)
        }
    };

    if (originalLoadedPreset) {
        const updatedPreset: Preset = { ...originalLoadedPreset };
        updatedPreset.name = trimmedName;
        updatedPreset.collection = collection.trim();

        const isEditingBaseConfig = !characterImage;
        if(isEditingBaseConfig){
            updatedPreset.baseConfig = config;
        }

        const existingImageIndex = updatedPreset.images.findIndex(img => img.url === characterImage?.url);

        if (characterImage && existingImageIndex > -1) {
            updatedPreset.images[existingImageIndex] = imageToSave;
        } else {
            const isPlaceholder = updatedPreset.images.length === 1 && updatedPreset.images[0].url.includes('placehold.co');
            if (isPlaceholder && characterImage) {
                updatedPreset.images = [imageToSave];
            } else if (characterImage) {
                updatedPreset.images.push(imageToSave);
            }
        }
        
        await updatePreset(updatedPreset);
        toast({ title: t('toastCharacterUpdated'), description: t('toastCharacterUpdatedDesc', { name: trimmedName }) });
    } else {
        const newPreset: Omit<Preset, 'id'> = {
            name: trimmedName,
            baseConfig: config,
            images: [imageToSave],
            story: '',
            collection: collection.trim(),
        };
        await addPreset(newPreset);
        toast({ title: t('toastCharacterSaved'), description: t('toastCharacterSavedDesc', { name: trimmedName }) });
    }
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
        randomConfig[category] = randomIndex === flattenedOptions.length ? ' ' : flattenedOptions[randomIndex] as string;
      }
    });

    setConfig(randomConfig);

    toast({ title: t('toastCharacterRandomized') });
  };

  return {
    config,
    presetName,
    setPresetName,
    characterImage,
    handleImageUpload,
    handleOptionSelect,
    savePreset,
    loadPresetForEditing,
    generatedPrompt,
    handleRandomize,
    seed,
    setSeed,
    collection,
    setCollection,
    getOptionsForCategory,
    isCategoryMultiSelect,
    contentMode,
    setContentMode,
  };
}
