
'use client';

import type { GenderCharacterOptions } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { ArrowLeft, ArrowRight, Dices, Save, Copy, Loader, Sparkles, Upload, ImageIcon, ShieldCheck, ShieldAlert, Languages, Library, PersonStanding, Award, Lock, Pencil, Users } from 'lucide-react';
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
import { useState, useEffect, useRef } from 'react';
import { improvePrompt } from '@/ai/flows/improve-prompt';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from '@/components/ui/scroll-area';
import Link from 'next/link';
import { Progress } from '@/components/ui/progress';
import { useI18n } from '@/lib/i18n.tsx';
import { useCharacterPresets } from '@/hooks/useCharacterPresets';
import { useDataPacks } from '@/hooks/useDataPacks';
import { useApiKey } from '@/hooks/useApiKey';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/firebase';
import { cn } from '@/lib/utils';
import { getCategoryIcon } from '@/lib/get-category-icon';
import { useProStatus } from '@/hooks/useProStatus';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { CollectionManager } from '@/components/character/CollectionManager';

const wizardSteps = [
  { 
    titleKey: 'stepAppearance', 
    categories: ['Gender', 'skin color', 'Hair Style', 'Hair Color', 'Body shape', 'Breast Shape', 'Breast Size'] 
  },
  { 
    titleKey: 'stepOutfit', 
    categories: ['Head', 'Face', 'Neck', 'Shoulders', 'Upper Torso', 'Arms', 'Hands', 'Waist', 'Lower Torso', 'Legs', 'Feet'] 
  },
  { 
    titleKey: 'stepExtras', 
    categories: ['Armor', 'Enhancer'] 
  },
  { 
    titleKey: 'stepSave', 
    categories: [] 
  },
];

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
    <ScrollArea className="h-64">
      <CardContent className="p-2">
        {!isMultiSelect && (
            <div className="grid grid-cols-2 gap-2">
            <Card 
                className={`cursor-pointer hover:bg-muted ${isSelected(' ') ? 'bg-primary text-primary-foreground' : ''}`}
                onClick={() => onSelect(category, ' ')}
            >
                <CardContent className="p-2 text-center text-xs">{t('none')}</CardContent>
            </Card>
            </div>
        )}
        {Object.entries(categoryOptions).map(([packName, options]) => {
          const pack = dataPacks.find(p => p.name === packName);
          const isPremium = pack?.type === 'premium';
          const isLocked = isPremium && !isPro;
          
          return (
            <div key={packName} className="mt-2">
              <h4 className="text-xs uppercase text-muted-foreground mb-2 px-1 flex items-center gap-2">
                {isLocked && <Lock className="h-3 w-3" />}
                {packName}
                {isPremium && !isLocked && <Award className="h-3 w-3 text-primary" />}
              </h4>
              <div className={cn("grid grid-cols-2 gap-2", isLocked && "opacity-50 pointer-events-none")}>
                {(options as string[]).length > 0 ? (
                  (options as string[]).map((option: string) => (
                    <Card 
                      key={`${category}-${packName}-${option}`} 
                      className={`cursor-pointer hover:bg-muted ${isSelected(option) ? 'bg-primary text-primary-foreground' : ''}`}
                      onClick={() => onSelect(category, option)}
                    >
                      <CardContent className="p-2 text-center text-xs">{option}</CardContent>
                    </Card>
                  ))
                ) : (
                  isLocked && <p className="col-span-2 text-center text-xs text-muted-foreground p-2">{t('proFeatureDesc')}</p>
                )}
              </div>
            </div>
          )
        })}
      </CardContent>
    </ScrollArea>
  );
};

const SaveStep = ({ 
    presetName, 
    setPresetName, 
    seed, 
    setSeed,
    collection,
    setCollection,
    characterImage, 
    editablePrompt, 
    setEditablePrompt,
    handleCopy,
    handleImprovePrompt,
    triggerFileSelect,
    fileInputRef,
    handleFileChange,
    isImprovingPrompt,
    isApiKeyLoaded,
    isPro,
    t 
}) => {
    
    const ImproveButton = () => {
        const button = (
        <Button size="sm" variant="outline" onClick={handleImprovePrompt} disabled={isImprovingPrompt || !isApiKeyLoaded || !isPro} className="flex-1">
            {isImprovingPrompt ? <Loader className="animate-spin h-4 w-4 mr-1" /> : <Sparkles className="h-4 w-4 mr-1" />} {t('improve')}
        </Button>
        );

        if (isPro) {
            return button;
        }

        return (
            <TooltipProvider>
                <Tooltip>
                <TooltipTrigger asChild>
                    <div className="flex-1">{button}</div>
                </TooltipTrigger>
                <TooltipContent>
                    <p className="flex items-center gap-2"><Award className="h-4 w-4 text-primary" /> {t('proFeature')}</p>
                </TooltipContent>
                </Tooltip>
            </TooltipProvider>
        );
    };

    return (
        <div className="space-y-4">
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
          <div className="space-y-2">
              <label className="text-xs uppercase text-muted-foreground">{t('imageSeed')}</label>
              <Input
                  value={seed}
                  onChange={(e) => setSeed(e.target.value)}
                  placeholder={t('imageSeedPlaceholder')}
                  className="!text-sm"
              />
          </div>
          <div className="space-y-2">
            <label className="text-xs uppercase text-muted-foreground">{t('characterImage')}</label>
            <Card>
                <CardContent className="p-4 flex items-center justify-center min-h-[150px] relative aspect-square">
                    {characterImage?.url ? (
                        <img src={characterImage.url} alt="Character" className="object-contain h-full w-full"/>
                    ) : (
                        <div className="text-center text-muted-foreground text-xs">
                            <ImageIcon className="mx-auto mb-2 h-8 w-8"/>
                            <p>{t('noImage')}</p>
                        </div>
                    )}
                </CardContent>
            </Card>
            <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
            <Button variant="outline" size="sm" className="w-full" onClick={triggerFileSelect}>
                <Upload className="mr-2 h-4 w-4"/> {t('uploadImage')}
            </Button>
          </div>
          <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-xs uppercase text-muted-foreground">{t('promptPreview')}</label>
                <Dialog>
                    <DialogTrigger asChild>
                         <Button variant="ghost" size="sm" className="text-xs h-auto py-0 px-1">
                            <Pencil className="h-3 w-3 mr-1"/> Edit Prompt
                         </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>{t('editImagePrompt')}</DialogTitle>
                            <DialogDescription>{t('characterPromptDesc')}</DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                            <Textarea
                                value={editablePrompt}
                                onChange={(e) => setEditablePrompt(e.target.value)}
                                rows={8}
                                className="!text-sm"
                            />
                             <ImproveButton />
                        </div>
                        <DialogFooter>
                            <DialogClose asChild>
                                <Button variant="outline">{t('close')}</Button>
                            </DialogClose>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
              </div>
              <Textarea 
                value={editablePrompt} 
                readOnly
                rows={4} 
                className="!text-sm bg-muted/50" 
              />
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => handleCopy(editablePrompt)} className="flex-1">
                  <Copy className="h-4 w-4 mr-1" /> {t('copy')}
                </Button>
              </div>
          </div>
        </div>
    );
};


export default function CreatorClient({ sfwOptions, nsfwOptions }: { sfwOptions: GenderCharacterOptions, nsfwOptions: GenderCharacterOptions }) {
  const { t, setLanguage, currentLanguage } = useI18n();
  const { presets, addPreset, updatePreset } = useCharacterPresets();
  const { dataPacks } = useDataPacks();
  const { apiKey, isLoaded: isApiKeyLoaded } = useApiKey();
  const router = useRouter();
  const { loading: authLoading } = useAuth();
  const { isPro } = useProStatus();

  const {
    config,
    presetName,
    setPresetName,
    characterImage,
    handleImageUpload,
    handleOptionSelect,
    generatedPrompt,
    handleRandomize,
    seed,
    setSeed,
    getOptionsForCategory,
    isCategoryMultiSelect,
    contentMode,
    setContentMode,
    loadPresetForEditing,
    savePreset,
    collection,
    setCollection
  } = useCharacterCreator({ sfwOptions, nsfwOptions, t, presets, addPreset, updatePreset, dataPacks });

  const [step, setStep] = useState(0);
  const [editablePrompt, setEditablePrompt] = useState(generatedPrompt);
  const [isImprovingPrompt, setIsImprovingPrompt] = useState(false);
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeAccordionItem, setActiveAccordionItem] = useState<string | undefined>(undefined);
  const accordionRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const currentStepInfo = wizardSteps[step];
  
  useEffect(() => {
    if (currentStepInfo && currentStepInfo.categories.length > 0) {
      setActiveAccordionItem(currentStepInfo.categories[0]);
    } else {
      setActiveAccordionItem(undefined);
    }
  }, [step, currentStepInfo]);

  useEffect(() => {
    if (activeAccordionItem) {
        setTimeout(() => {
            const ref = accordionRefs.current[activeAccordionItem];
            ref?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 100); 
    }
  }, [activeAccordionItem]);


  useEffect(() => {
    setEditablePrompt(generatedPrompt);
  }, [generatedPrompt]);

  const handleSelectionAndAdvance = (category: string, value: string) => {
    handleOptionSelect(category, value);
    if (!isCategoryMultiSelect(category)) {
      const currentCategories = wizardSteps[step].categories;
      const currentIndex = currentCategories.indexOf(category);
      if (currentIndex < currentCategories.length - 1) {
        setActiveAccordionItem(currentCategories[currentIndex + 1]);
      } else {
        setActiveAccordionItem(undefined);
      }
    }
  };


  const handleImprovePrompt = async () => {
    if (!apiKey) {
      toast({ title: t('error'), description: t('toastApiKeyMissing'), variant: 'destructive'});
      return;
    }
    if (!isPro) {
      toast({ title: t('proFeature'), description: t('proFeatureDesc'), variant: 'destructive'});
      return;
    }
    setIsImprovingPrompt(true);
    try {
      const result = await improvePrompt({ prompt: editablePrompt, apiKey });
      if (result.refinedPrompt?.trim()) {
        setEditablePrompt(result.refinedPrompt);
        toast({ title: t('toastPromptImproved'), description: t('toastPromptImprovedDesc')});
      } else {
        toast({ title: t('error'), description: t('toastPromptImproveError'), variant: 'destructive'});
      }
    } catch (error) {
      console.error('Failed to improve prompt:', error);
      toast({ title: t('error'), description: t('toastPromptImproveError'), variant: 'destructive'});
    } finally {
      setIsImprovingPrompt(false);
    }
  };
  
  const handleSaveAndExit = async () => {
    if (!presetName) {
        toast({ title: t('error'), description: t('toastNameCharacterError'), variant: 'destructive'});
        return;
    }
    await savePreset(editablePrompt);
    router.push('/gallery');
  }

  const handleCopy = (text: string) => {
    if(!text) return;
    navigator.clipboard.writeText(text);
    toast({ title: t('toastCopied') });
  };

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      handleImageUpload(file);
    }
    event.target.value = '';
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
        toast({ title: t('toastCharacterLoaded'), description: t('toastCharacterLoadedDesc', { name: preset.name }) });
      }
  }

  const progressValue = ((step + 1) / wizardSteps.length) * 100;

  const renderStepContent = () => {
    if (step === 3) {
      return (
        <SaveStep
            presetName={presetName}
            setPresetName={setPresetName}
            seed={seed}
            setSeed={setSeed}
            collection={collection}
            setCollection={setCollection}
            characterImage={characterImage}
            editablePrompt={editablePrompt}
            setEditablePrompt={setEditablePrompt}
            handleCopy={handleCopy}
            handleImprovePrompt={handleImprovePrompt}
            triggerFileSelect={triggerFileSelect}
            fileInputRef={fileInputRef}
            handleFileChange={handleFileChange}
            isImprovingPrompt={isImprovingPrompt}
            isApiKeyLoaded={isApiKeyLoaded}
            isPro={isPro}
            t={t}
        />
      );
    }

    const renderCategoryItem = (category: string) => {
      const Icon = getCategoryIcon(category);
      const isMulti = isCategoryMultiSelect(category);

      return (
        <AccordionItem 
            value={category} 
            key={category} 
            className="border-b-0"
            ref={el => accordionRefs.current[category] = el}
        >
          <AccordionTrigger>
             <CardHeader className="p-3 w-full text-left flex flex-row items-center gap-2">
              <Icon className="h-4 w-4 text-primary" />
              <CardTitle className="text-sm">{category.replace(/-/g, ' ')}</CardTitle>
            </CardHeader>
          </AccordionTrigger>
          <AccordionContent>
            <CategorySelection 
              category={category}
              config={config}
              getOptionsForCategory={getOptionsForCategory}
              onSelect={handleSelectionAndAdvance}
              isMultiSelect={isMulti}
              isPro={isPro}
              dataPacks={dataPacks}
              t={t}
            />
          </AccordionContent>
        </AccordionItem>
      );
    };

    return (
       <Accordion 
          type="single" 
          collapsible 
          className="w-full space-y-2"
          value={activeAccordionItem}
          onValueChange={setActiveAccordionItem}
       >
        {currentStepInfo.categories.map(renderCategoryItem)}
      </Accordion>
    );
  };

  return (
    <main className="bg-background text-foreground min-h-screen font-body">
      <div className="container mx-auto max-w-2xl h-screen flex flex-col p-4">
        <header className="flex flex-wrap items-center justify-between gap-2 py-2 border-b shrink-0">
          <div className="flex items-center gap-2">
             <Link href="/gallery">
              <Button variant="outline"><Library className="mr-2 h-4 w-4" /> {t('characterGallery')}</Button>
            </Link>
          </div>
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
            <Button variant="ghost" size="icon" onClick={() => handleRandomize(currentStepInfo.categories)}><Dices /></Button>
            <Link href="/feed">
              <Button variant="ghost" size="icon" title={t('communityFeed')}><Users /></Button>
            </Link>
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="ghost" size="icon" title={t('loadCharacter')}><Save /></Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{t('loadCharacter')}</DialogTitle>
                  <DialogDescription>{t('loadCharacterDesc')}</DialogDescription>
                </DialogHeader>
                 <ScrollArea className="max-h-60 pr-4 -mr-4">
                  <div className="space-y-2">
                    {presets.length > 0 ? presets.map((preset) => (
                      <div key={preset.name} className="flex items-center justify-between p-2 border-3 rounded bg-card">
                        <span className="text-sm truncate pr-2">{preset.name}</span>
                        <div className="flex gap-2">
                          <DialogClose asChild>
                            <Button size="sm" onClick={() => handleLoad(preset.name)}>{t('load')}</Button>
                          </DialogClose>
                        </div>
                      </div>
                    )) : (
                      <p className="text-sm text-muted-foreground text-center py-4">{t('noCharactersSaved')}</p>
                    )}
                  </div>
                </ScrollArea>
              </DialogContent>
            </Dialog>
          </div>
        </header>

        <div className="flex-1 flex flex-col py-4 overflow-hidden">
            <div className="shrink-0 space-y-2 mb-4">
                <Progress value={progressValue} />
                <h2 className="text-center uppercase text-sm">{t(currentStepInfo.titleKey)}</h2>
            </div>
            
            <ScrollArea className="flex-1 pr-3 -mr-3">
                {renderStepContent()}
            </ScrollArea>
        </div>

        <footer className="shrink-0 flex gap-2 items-center pt-4 border-t">
            <Button 
                variant="outline"
                onClick={() => setStep(s => Math.max(0, s - 1))}
                disabled={step === 0}
                className="flex-1"
            >
              <ArrowLeft className="h-4 w-4 mr-2"/>
              {t('back')}
            </Button>
            {step < wizardSteps.length - 1 ? (
                <Button onClick={() => setStep(s => Math.min(wizardSteps.length - 1, s + 1))} className="flex-1">
                    {t('next')}
                    <ArrowRight className="h-4 w-4 ml-2"/>
                </Button>
            ) : (
                <Dialog>
                    <DialogTrigger asChild>
                        <Button className="flex-1" disabled={!presetName || authLoading}>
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
            )}
        </footer>
      </div>
    </main>
  );
}

    
