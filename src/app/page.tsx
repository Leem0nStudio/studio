
'use client';

import { useState, useEffect, useCallback } from 'react';
import { CharacterConfiguration, GearSlot, GearItem, Preset } from '@/lib/types';
import { gearData, GEAR_SLOTS } from '@/lib/gear-data';
import CharacterDisplay from '@/components/character-display';
import PromptPanel from '@/components/prompt-panel';
import ControlsPanel from '@/components/controls-panel';
import { useToast } from '@/hooks/use-toast';

export default function GrimforgeAlchemistPage() {
  const [config, setConfig] = useState<CharacterConfiguration>({});
  const [presets, setPresets] = useState<Preset[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    try {
      const savedPresets = localStorage.getItem('grimforge-presets');
      if (savedPresets) {
        setPresets(JSON.parse(savedPresets));
      }
    } catch (error) {
      console.error('Failed to load presets from localStorage', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not load presets from your browser storage.',
      });
    }
  }, [toast]);

  const handleGearSelect = useCallback((slot: GearSlot, item: GearItem | undefined) => {
    setConfig((prev) => {
      const newConfig = { ...prev };
      if (item) {
        newConfig[slot] = item;
      } else {
        delete newConfig[slot];
      }
      return newConfig;
    });
  }, []);

  const handleRandomize = useCallback(() => {
    const randomConfig: CharacterConfiguration = {};
    GEAR_SLOTS.forEach((slot) => {
      // Give a chance for a slot to be empty
      if (Math.random() > 0.3) {
        const items = gearData[slot];
        if (items.length > 0) {
          const randomIndex = Math.floor(Math.random() * items.length);
          randomConfig[slot] = items[randomIndex];
        }
      }
    });
    setConfig(randomConfig);
    toast({
      title: 'Character Randomized',
      description: 'A new hero is born from the ether!',
    });
  }, [toast]);

  const handleSavePreset = (name: string) => {
    if (!name.trim()) {
      toast({ variant: 'destructive', title: 'Error', description: 'Preset name cannot be empty.' });
      return;
    }
    const newPreset: Preset = { name, config };
    const updatedPresets = [...presets.filter(p => p.name !== name), newPreset];
    setPresets(updatedPresets);
    localStorage.setItem('grimforge-presets', JSON.stringify(updatedPresets));
    toast({ title: 'Preset Saved', description: `'${name}' has been saved.` });
  };

  const handleLoadPreset = (preset: Preset) => {
    setConfig(preset.config);
    toast({ title: 'Preset Loaded', description: `Now crafting '${preset.name}'.` });
  };

  const handleDeletePreset = (name: string) => {
    const updatedPresets = presets.filter(p => p.name !== name);
    setPresets(updatedPresets);
    localStorage.setItem('grimforge-presets', JSON.stringify(updatedPresets));
    toast({ title: 'Preset Deleted', description: `'${name}' has been removed.` });
  };

  const handleExport = () => {
    try {
      const configString = btoa(JSON.stringify(config));
      navigator.clipboard.writeText(configString);
      toast({ title: 'Copied to Clipboard', description: 'Character wildcard string is ready to be shared.' });
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error', description: 'Could not export character.' });
    }
  };

  const handleImport = (importString: string) => {
    try {
      const decodedString = atob(importString);
      const importedConfig = JSON.parse(decodedString);
      // Basic validation
      if (typeof importedConfig === 'object' && importedConfig !== null) {
        setConfig(importedConfig);
        toast({ title: 'Import Successful', description: 'Character configuration has been loaded.' });
      } else {
        throw new Error('Invalid format');
      }
    } catch (error) {
      toast({ variant: 'destructive', title: 'Import Failed', description: 'The provided string is not a valid character wildcard.' });
    }
  };
  
  return (
    <main className="min-h-screen bg-background text-foreground font-body p-4 sm:p-6 md:p-8">
      <div className="container mx-auto max-w-6xl">
        <header className="text-center mb-6 md:mb-8">
          <h1 className="text-3xl md:text-5xl font-bold font-headline text-primary tracking-wider">Grimforge Alchemist</h1>
          <p className="text-muted-foreground mt-2 text-sm md:text-base">Forge character concepts and bring them to life.</p>
        </header>

        <div className="grid lg:grid-cols-5 gap-6 md:gap-8">
          <div className="lg:col-span-3">
            <CharacterDisplay config={config} onGearSelect={handleGearSelect} />
          </div>

          <div className="lg:col-span-2 space-y-6 md:space-y-8">
            <PromptPanel config={config} />
            <ControlsPanel
              onRandomize={handleRandomize}
              onSave={handleSavePreset}
              onLoad={handleLoadPreset}
              onDelete={handleDeletePreset}
              onImport={handleImport}
              onExport={handleExport}
              presets={presets}
            />
          </div>
        </div>
      </div>
    </main>
  );
}
