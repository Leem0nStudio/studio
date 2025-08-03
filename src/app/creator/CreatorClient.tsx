
'use client';

import type { GenderCharacterOptions } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Dices, Save, Copy, Loader, Sparkles, Upload, ImageIcon, ShieldCheck, ShieldAlert, Languages, Library, Award, Lock, Users } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { useCharacterCreator } from '@/hooks/useCharacterCreator';
import { useState, useEffect, useMemo, useRef } from 'react';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from '@/components/ui/scroll-area';
import Link from 'next/link';
import { useI18n } from '@/app/i18n';
import { useCharacterPresets } from '@/hooks/useCharacterPresets';
import { useDataPacks } from '@/hooks/useDataPacks';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/firebase';
import { cn } from '@/lib/utils';
import { getCategoryIcon } from '@/lib/get-category-icon';
import { useProStatus } from '@/hooks/useProStatus';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { CollectionManager } from '@/components/character/CollectionManager';

const CategorySelection = ({ 
  category, 
  config, 
  getOptionsForCategory, 
  onSelect,
  isMultiSelect,
  isPro,
  dataPacks,
  t
}: {
  category: string;
  config: any;
  getOptionsForCategory: (category: string) => { options: any; packSources: any; };
  onSelect: (category: string, value: string) => void;
  isMultiSelect: boolean;
  isPro: boolean;
  dataPacks: any[];
  t: (key: string) => string;
}) => {
  const { options: categoryOptions } = getOptionsForCategory(category);
  const currentSelection = config[category] || (isMultiSelect ? [] : ' ');

  const isSelected = (option: string) => {
    if (isMultiSelect) {
      return Array.isArray(currentSelection) && currentSelection.includes(option);
    }
    return currentSelection === option;
  };

  return (
    <div className="grid grid-cols-2 gap-2">
      {!isMultiSelect && (
        <Card 
            className={`cursor-pointer hover:bg-muted ${isSelected(' ') ? 'bg-primary text-primary-foreground' : ''}`}
            onClick={() => onSelect(category, ' ')}
        >
            <CardContent className="p-2 text-center text-xs">{t('none')}</CardContent>
        </Card>
      )}
      {Object.entries(categoryOptions).map(([packName, options]) => {
        const pack = dataPacks.find(p => p.name === packName);
        const isPremium = pack?.type === 'premium';
        const isLocked = isPremium && !isPro;
        
        return (
          <div key={packName} className="contents">
            {(options as string[]).map((option: string) => (
                <Card 
                  key={`${category}-${packName}-${option}`} 
                  className={cn(
                    `cursor-pointer hover:bg-muted`,
                    isSelected(option) ? 'bg-primary text-primary-foreground' : '',
                    isLocked && "opacity-50 pointer-events-none"
                  )}
                  onClick={() => !isLocked && onSelect(category, option)}
                >
                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger className="w-full">
                                <CardContent className="p-2 text-center text-xs flex items-center justify-center gap-2">
                                    {isLocked && <Lock className="h-3 w-3" />}
                                    {option}
                                </CardContent>
                            </TooltipTrigger>
                            {isLocked && (
                                <TooltipContent>
                                    <p className="flex items-center gap-2"><Award className="h-4 w-4 text-primary" /> {t('proFeatureDesc')}</p>
                                </TooltipContent>
                            )}
                        </Tooltip>
                    </TooltipProvider>
                </Card>
            ))}
          </div>
        )
      })}
    </div>
  );
};


export default function CreatorClient({ sfwOptions, nsfwOptions }: { sfwOptions: GenderCharacterOptions, nsfwOptions: GenderCharacterOptions }) {
  const { t, setLanguage, currentLanguage } = useI18n();
  const { presets, addPreset, updatePreset, loading: presetsLoading } = useCharacterPresets();
  const { dataPacks, loading: dataPacksLoading } = useDataPacks();
  const { isPro, loading: proStatusLoading } = useProStatus();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  
  const [openAccordion, setOpenAccordion] = useState<string[]>(['Gender']);
  const accordionRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const {
    config,
    presetName,
    setPresetName,
    handleOptionSelect: originalHandleOptionSelect,
    generatedPrompt,
    handleRandomize,
    getOptionsForCategory,
    isCategoryMultiSelect,
    contentMode,
    setContentMode,
    loadPresetForEditing,
    savePreset,
    collection,
    setCollection
  } = useCharacterCreator({ sfwOptions, nsfwOptions, t, presets, addPreset, updatePreset, dataPacks });

  const { toast } = useToast();

  const allCategories = useMemo(() => {
    const categories = new Set<string>();
    ['Common', 'Male', 'Female'].forEach(gender => {
        Object.keys(sfwOptions[gender as keyof GenderCharacterOptions]).forEach(cat => categories.add(cat));
        Object.keys(nsfwOptions[gender as keyof GenderCharacterOptions]).forEach(cat => categories.add(cat));
    });
    return ['Gender', ...Array.from(categories)];
  }, [sfwOptions, nsfwOptions]);

  const handleOptionSelect = (category: string, value: string) => {
    originalHandleOptionSelect(category, value);

    if (!isCategoryMultiSelect(category)) {
      const currentIndex = allCategories.indexOf(category);
      if (currentIndex !== -1 && currentIndex < allCategories.length - 1) {
        const nextCategory = allCategories[currentIndex + 1];
        setOpenAccordion([nextCategory]);
        setTimeout(() => {
          accordionRefs.current[nextCategory]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 100);
      } else {
        setOpenAccordion([]); // Close the last accordion
      }
    }
  };

  const handleSaveAndExit = async () => {
    if (authLoading) return;
    if (!user) {
        toast({ title: t('error'), description: t('mustBeLoggedIn'), variant: 'destructive'});
        return;
    }
    if (!presetName) {
        toast({ title: t('error'), description: t('toastNameCharacterError'), variant: 'destructive'});
        return;
    }
    await savePreset();
    router.push('/gallery');
  }

  const handleCopy = (text: string) => {
    if(!text) return;
    navigator.clipboard.writeText(text);
    toast({ title: t('toastCopied') });
  };

  const toggleContentMode = () => {
    const newMode = contentMode === 'sfw' ? 'nsfw' : 'sfw';
    setContentMode(newMode);
    toast({
        title: t('toastModeChanged', { mode: newMode.toUpperCase() }),
        description: t('toastModeChangedDesc'),
    });
  };
  
  const toggleLanguage = () => {
    setLanguage(currentLanguage === 'en' ? 'es' : 'en');
  }
  
  const handleLoad = (presetName: string) => {
      const preset = presets.find(p => p.name === presetName);
      if (preset) {
        loadPresetForEditing(preset);
      }
  }

  return (
    <div className="flex flex-col h-screen">
        {/* Header */}
        <header className="flex items-center justify-between gap-2 py-2 px-4 border-b shrink-0">
          <h1 className="text-lg font-semibold">{t('characterCreator')}</h1>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={toggleLanguage} title={t('toggleLanguage')}><Languages /></Button>
            <Button 
                variant="ghost"
                size="icon"
                onClick={toggleContentMode}
                title={t('toggleContentMode', { mode: contentMode === 'sfw' ? 'NSFW' : 'SFW' })}
            >
                {contentMode === 'sfw' ? <ShieldCheck /> : <ShieldAlert />}
            </Button>
            <Button variant="ghost" size="icon" onClick={() => handleRandomize(allCategories)}><Dices /></Button>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 grid md:grid-cols-2 gap-4 p-4 overflow-y-auto">
            {/* Left Column */}
            <div className="flex flex-col gap-4">
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">{t('characterDetails')}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-xs uppercase text-muted-foreground">{t('characterName')}</label>
                            <Input 
                                value={presetName}
                                onChange={(e) => setPresetName(e.target.value)}
                                placeholder={t('characterNamePlaceholder')}
                                className="!text-sm"
                            />
                        </div>
                         <div className="space-y-2">
                            <label className="text-xs uppercase text-muted-foreground">{t('collection')}</label>
                            <CollectionManager currentCollection={collection} onCollectionChange={setCollection} t={t} />
                        </div>
                    </CardContent>
                </Card>
                <Card className="flex-1 flex flex-col">
                    <CardHeader>
                        <CardTitle className="text-base">{t('promptPreview')}</CardTitle>
                    </CardHeader>
                    <CardContent className="flex-1 flex flex-col">
                      <Textarea 
                        value={generatedPrompt} 
                        readOnly
                        rows={6} 
                        className="!text-sm bg-muted/50 flex-1" 
                      />
                      <Button size="sm" variant="outline" onClick={() => handleCopy(generatedPrompt)} className="mt-2">
                          <Copy className="h-4 w-4 mr-1" /> {t('copy')}
                      </Button>
                    </CardContent>
                </Card>
            </div>

            {/* Right Column */}
            <div className="h-full">
                 <Accordion 
                    type="multiple" 
                    className="w-full space-y-2"
                    value={openAccordion}
                    onValueChange={setOpenAccordion}
                >
                    {allCategories.map((category) => {
                        const Icon = getCategoryIcon(category);
                        return (
                        <AccordionItem 
                            value={category} 
                            key={category} 
                            className="border-b-0 rounded-md bg-card"
                            ref={(el) => { accordionRefs.current[category] = el; }}
                        >
                            <AccordionTrigger>
                                <CardHeader className="p-3 w-full text-left flex flex-row items-center gap-2">
                                <Icon className="h-4 w-4 text-primary" />
                                <CardTitle className="text-sm">{category.replace(/-/g, ' ')}</CardTitle>
                                </CardHeader>
                            </AccordionTrigger>
                            <AccordionContent className="p-4 pt-0">
                                <CategorySelection 
                                category={category}
                                config={config}
                                getOptionsForCategory={getOptionsForCategory}
                                onSelect={handleOptionSelect}
                                isMultiSelect={isCategoryMultiSelect(category)}
                                isPro={isPro}
                                dataPacks={dataPacks}
                                t={t}
                                />
                            </AccordionContent>
                        </AccordionItem>
                    )})}
                </Accordion>
            </div>
        </main>

        {/* Footer */}
        <footer className="p-4 border-t bg-background shrink-0">
            <Dialog>
                <DialogTrigger asChild>
                    <Button className="w-full" disabled={authLoading}>
                      <Save className="h-4 w-4 mr-2"/>
                      {t('saveCharacter')}
                    </Button>
                </DialogTrigger>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{t('confirmSave')}</DialogTitle>
                        <DialogDescription>{t('confirmSaveDesc', { name: presetName })}</DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <DialogClose asChild>
                            <Button variant="outline">{t('cancel')}</Button>
                        </DialogClose>
                        <DialogClose asChild>
                            <Button onClick={handleSaveAndExit} disabled={authLoading}>{t('saveAndExit')}</Button>
                        </DialogClose>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </footer>
    </div>
  );
}
