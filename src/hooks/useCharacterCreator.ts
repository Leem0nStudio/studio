
'use client';

import { useState, useMemo, useEffect, useCallback } from 'react';
import type { CharacterConfiguration, Preset, CharacterOptions, DataPack } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { resolvePrompt } from '@/lib/prompt-resolver';
import yaml from 'js-yaml';
import { useSearchParams, useRouter } from 'next/navigation';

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
  const [characterImage, setCharacterImage] = useState<string | undefined>(undefined);
  const [seed, setSeed] = useState('');
  const { toast } = useToast();
  const searchParams = useSearchParams();
  const router = useRouter();
  const [isDirty, setIsDirty] = useState(false);

  // State to hold the parsed and validated options
  const [validCharacterOptions, setValidCharacterOptions] = useState<CharacterOptions>({});

  // Load presets and data packs from localStorage on mount
  useEffect(() => {
    let isMounted = true;

    const loadData = () => {
        try {
            const storedPresets = localStorage.getItem(PRESETS_STORAGE_KEY);
            const loadedPresets = storedPresets ? JSON.parse(storedPresets) : [];
            if (isMounted) setPresets(loadedPresets);

            const storedDataPacks = localStorage.getItem(DATAPACKS_STORAGE_KEY);
            if (storedDataPacks && isMounted) {
                setDataPacks(JSON.parse(storedDataPacks));
            }

            const presetToLoadName = searchParams.get('load');
            if (presetToLoadName) {
                const presetToLoad = loadedPresets.find((p: Preset) => p.name === decodeURIComponent(presetToLoadName));
                if (presetToLoad) {
                    setConfig(presetToLoad.config);
                    setCharacterImage(presetToLoad.image);
                    setPresetName(presetToLoad.name);
                    setSeed(presetToLoad.seed || '');
                    setIsDirty(false); 
                    router.replace('/creator', { scroll: false });
                }
            }
        } catch (error) {
            console.error("Failed to load data from localStorage", error);
            toast({ title: 'Error', description: 'Could not load data from your browser.', variant: 'destructive'});
        }
    };
    
    loadData();

    return () => { isMounted = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Run only once on mount

  const resetDirtyState = useCallback(() => {
    setIsDirty(false);
  }, []);

  const handleLoadPreset = useCallback((presetToLoad: Preset, showToast = true) => {
    setConfig(presetToLoad.config);
    setCharacterImage(presetToLoad.image);
    setPresetName(presetToLoad.name);
    setSeed(presetToLoad.seed || '');
    
    if (showToast) {
        toast({ title: 'Character Loaded!', description: `"${presetToLoad.name}" has been loaded.` });
    }
    resetDirtyState();
  }, [toast, resetDirtyState]);


  const handleOptionSelect = (category: string, value: string) => {
    setConfig((prev) => ({ ...prev, [category]: value }));
    setIsDirty(true);
  };
  
  const handlePresetNameChange = (name: string) => {
    setPresetName(name);
    setIsDirty(true);
  };

  const handleSeedChange = (newSeed: string) => {
    setSeed(newSeed);
    setIsDirty(true);
  };
  
  const handleImageUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      setCharacterImage(e.target?.result as string);
      setIsDirty(true);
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
    resetDirtyState();
  };
  
  const handleDeletePreset = (presetToDelete: Preset) => {
    const updatedPresets = presets.filter(p => p.name !== presetToDelete.name);
    setPresets(updatedPresets);
    localStorage.setItem(PRESETS_STORAGE_KEY, JSON.stringify(updatedPresets));
    toast({ title: 'Character Deleted!', description: `"${presetToDelete.name}" has been deleted.` });
  };
  
  // This useEffect handles parsing YAML and showing toasts, which are side effects
  useEffect(() => {
    if (activeTab === 'base') {
      setValidCharacterOptions(baseCharacterOptions);
      return;
    }
    
    const activePack = dataPacks.find(p => p.name === activeTab);
    if (activePack && activePack.yamlContent) {
      try {
        const options = yaml.load(activePack.yamlContent) as CharacterOptions;
        if (typeof options === 'object' && options !== null) {
          setValidCharacterOptions(options);
        } else {
          toast({ title: 'Data Pack Warning', description: `Content of "${activeTab}" is not a valid set of options.`, variant: 'destructive' });
          setValidCharacterOptions({});
        }
      } catch (e) {
        console.error("Error parsing YAML from data pack:", e);
        toast({ title: 'Data Pack Error', description: `Could not load options for "${activeTab}". The YAML might be invalid.`, variant: 'destructive' });
        setValidCharacterOptions({});
      }
    } else {
        setValidCharacterOptions({});
    }
  }, [activeTab, dataPacks, baseCharacterOptions, toast]);


  const generatedPrompt = useMemo(() => {
    return resolvePrompt(config);
  }, [config]);

  const handleRandomize = () => {
    const randomConfig: CharacterConfiguration = {};
    const allOptions: CharacterOptions = { ...baseCharacterOptions };
    dataPacks.forEach(pack => {
        try {
            if (pack.yamlContent) {
              const packOptions = yaml.load(pack.yamlContent) as CharacterOptions;
              if (typeof packOptions === 'object' && packOptions !== null) {
                  Object.assign(allOptions, packOptions);
              }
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
    setCharacterImage(undefined);
    setPresetName('');
    setSeed('');
    setIsDirty(true);
    toast({ title: 'Character Randomized!' });
  };


  return {
    config,
    presets,
    dataPacks,
    activeTab,
    setActiveTab,
    presetName,
    setPresetName: handlePresetNameChange,
    characterImage,
    handleImageUpload,
    handleOptionSelect,
    handleSavePreset,
    handleLoadPreset,
    handleDeletePreset,
    currentCharacterOptions: validCharacterOptions,
    generatedPrompt,
    handleRandomize,
    seed,
    setSeed: handleSeedChange,
    isDirty,
    resetDirtyState,
  };
}
