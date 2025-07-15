
'use client';

import { useState, useEffect, useRef } from 'react';
import type { Preset } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { ArrowLeft, Trash2, ImageIcon, Bot, FileText, Wand2, Copy, Loader, Languages, PlusCircle, Pencil, Share2, Import } from 'lucide-react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, type CarouselApi } from '@/components/ui/carousel';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from '@/components/ui/dialog';
import { generateStory } from '@/ai/flows/generate-story-flow';
import { translateText } from '@/ai/flows/translate-text-flow';
import { improvePrompt } from '@/ai/flows/improve-prompt';
import { resolvePrompt } from '@/lib/prompt-resolver';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useI18n } from '@/lib/i18n.tsx';


function PromptDialog({ preset, t }: { preset: Preset, t: (key: string) => string }) {
    const { toast } = useToast();
    const [isImproving, setIsImproving] = useState(false);
    const [improvedPrompt, setImprovedPrompt] = useState('');
    const originalPrompt = resolvePrompt(preset.baseConfig);

    const handleImprovePrompt = async () => {
        setIsImproving(true);
        setImprovedPrompt('');
        try {
            const { refinedPrompt } = await improvePrompt({ prompt: originalPrompt });
            setImprovedPrompt(refinedPrompt);
        } catch (error) {
            console.error('Failed to improve prompt:', error);
            toast({ title: t('error'), description: t('toastPromptImproveError'), variant: 'destructive'});
        } finally {
            setIsImproving(false);
        }
    };
    
    const handleCopy = (text: string) => {
        if(!text) return;
        navigator.clipboard.writeText(text);
        toast({ title: t('toastCopied') });
    };

    return (
        <DialogContent className="font-body w-[95vw] max-w-2xl h-[90vh] flex flex-col">
            <DialogHeader>
                <DialogTitle>{t('characterPrompt')}</DialogTitle>
                <DialogDescription>{t('characterPromptDesc')}</DialogDescription>
            </DialogHeader>
            <div className="flex-1 space-y-4 py-4 overflow-y-auto">
                <div>
                    <h3 className="text-sm uppercase mb-2 text-muted-foreground">{t('originalPrompt')}</h3>
                    <div className="relative p-3 border-3 rounded bg-muted/30">
                        <p className="text-xs whitespace-pre-wrap">{originalPrompt}</p>
                        <Button size="icon" variant="ghost" className="absolute top-1 right-1 h-7 w-7" onClick={() => handleCopy(originalPrompt)}>
                            <Copy className="h-4 w-4" />
                        </Button>
                    </div>
                </div>

                <Button onClick={handleImprovePrompt} disabled={isImproving} className="w-full">
                    {isImproving ? <Loader className="animate-spin mr-2 h-4 w-4" /> : <Wand2 className="mr-2 h-4 w-4" />}
                    {isImproving ? t('improving') : t('improveWithAi')}
                </Button>

                {(isImproving || improvedPrompt) && (
                    <div>
                        <h3 className="text-sm uppercase mb-2 text-muted-foreground">{t('improvedPrompt')}</h3>
                        <div className="relative p-3 border-3 rounded bg-muted/30">
                            {isImproving && !improvedPrompt ? (
                                <p className="text-xs text-center animate-pulse">{t('generating')}</p>
                            ) : (
                                <p className="text-xs whitespace-pre-wrap">{improvedPrompt}</p>
                            )}
                            {improvedPrompt && (
                                <Button size="icon" variant="ghost" className="absolute top-1 right-1 h-7 w-7" onClick={() => handleCopy(improvedPrompt)}>
                                    <Copy className="h-4 w-4" />
                                </Button>
                            )}
                        </div>
                    </div>
                )}
            </div>
            <DialogFooter className="pt-4 border-t-3 border-border">
                <DialogClose asChild>
                    <Button variant="outline" className="w-full">{t('close')}</Button>
                </DialogClose>
            </DialogFooter>
        </DialogContent>
    )
}

function StoryDialog({ preset, onStoryUpdate, t }: { preset: Preset, onStoryUpdate: (presetName: string, newStory: string) => void, t: (key: string) => string }) {
  const [story, setStory] = useState(preset.story || '');
  const [translatedStory, setTranslatedStory] = useState('');
  const [targetLanguage, setTargetLanguage] = useState('Spanish');
  const [isGeneratingStory, setIsGeneratingStory] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const { toast } = useToast();
  const generatedPrompt = resolvePrompt(preset.baseConfig);

  useEffect(() => {
    setStory(preset.story || '');
    setTranslatedStory('');
  }, [preset]);
  
  const languageOptions = [
      { value: 'Spanish', label: 'Spanish' },
      { value: 'French', label: 'French' },
      { value: 'Japanese', label: 'Japanese' },
      { value: 'German', label: 'German' },
  ];

  const handleGenerateStory = async () => {
    setIsGeneratingStory(true);
    setStory('');
    setTranslatedStory('');
    try {
      const { story } = await generateStory({ prompt: generatedPrompt, characterName: preset.name });
      setStory(story);
      onStoryUpdate(preset.name, story);
    } catch (error) {
      console.error('Failed to generate story:', error);
      toast({ title: t('error'), description: t('toastStoryError'), variant: 'destructive'});
    } finally {
      setIsGeneratingStory(false);
    }
  };
  
  const handleTranslateStory = async () => {
    if (!story) return;
    setIsTranslating(true);
    setTranslatedStory('');
    try {
      const { translatedText } = await translateText({ text: story, targetLanguage });
      setTranslatedStory(translatedText);
    } catch (error) {
      console.error('Failed to translate story:', error);
      toast({ title: t('error'), description: t('toastTranslateError'), variant: 'destructive'});
    } finally {
      setIsTranslating(false);
    }
  };
  
  const handleCopy = (text: string) => {
    if(!text) return;
    navigator.clipboard.writeText(text);
    toast({ title: t('toastCopied') });
  };

  return (
    <DialogContent className="font-body w-[95vw] max-w-2xl h-[90vh] flex flex-col">
      <DialogHeader>
        <DialogTitle>{t('storyFor', { name: preset.name })}</DialogTitle>
        <DialogDescription>{t('storyDesc')}</DialogDescription>
      </DialogHeader>
      
      <div className="flex-1 overflow-y-auto space-y-4 p-1">
        <Button onClick={handleGenerateStory} disabled={isGeneratingStory} className="w-full shrink-0">
          {isGeneratingStory ? <Loader className="animate-spin mr-2" /> : <Bot className="mr-2 h-4 w-4" />}
          {isGeneratingStory ? t('generating') : (story ? t('regenerateStory') : t('generateStory'))}
        </Button>
        
        {isGeneratingStory && !story && <p className="text-sm text-center animate-pulse">{t('writingStory')}</p>}
        
        {story && (
            <div className="relative p-4 border-3 rounded bg-muted/30 space-y-2">
                <p className="text-xs whitespace-pre-wrap">{story}</p>
                <Button size="icon" variant="ghost" className="absolute top-2 right-2 h-8 w-8" onClick={() => handleCopy(story)}>
                    <Copy className="h-4 w-4" />
                </Button>
            </div>
        )}

        {(isTranslating || translatedStory) && (
          <div className="relative p-4 border-3 rounded bg-muted/30">
              {isTranslating && !translatedStory ? (
                  <p className="text-xs text-center animate-pulse">{t('translating')}</p>
              ) : (
                 <p className="text-xs whitespace-pre-wrap">{translatedStory}</p>
              )}
            {translatedStory && (
              <Button size="icon" variant="ghost" className="absolute top-2 right-2 h-8 w-8" onClick={() => handleCopy(translatedStory)}>
                <Copy className="h-4 w-4" />
              </Button>
            )}
          </div>
        )}
      </div>

      {story && (
        <div className="flex gap-2 items-center p-4 border-t border-border shrink-0">
          <Select onValueChange={setTargetLanguage} defaultValue={targetLanguage}>
            <SelectTrigger className="w-[150px] !text-xs h-9">
              <Languages className="h-3 w-3 mr-1"/>
              <SelectValue placeholder={t('language')} />
            </SelectTrigger>
            <SelectContent>
              {languageOptions.map(lang => (
                <SelectItem key={lang.value} value={lang.value} className="!text-xs">
                  {lang.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button onClick={handleTranslateStory} disabled={isTranslating} size="sm" variant="outline" className="flex-1 h-9">
            {isTranslating ? <Loader className="animate-spin h-4 w-4" /> : t('translate')}
          </Button>
        </div>
      )}

      <DialogFooter className="p-4 pt-0">
        <DialogClose asChild>
          <Button variant="outline" className="w-full">{t('close')}</Button>
        </DialogClose>
      </DialogFooter>
    </DialogContent>
  );
}

function ExportDialog({ preset, t }: { preset: Preset, t: (key: string) => string }) {
  const { toast } = useToast();
  const exportString = btoa(encodeURIComponent(JSON.stringify(preset)));

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: t('toastCopied') });
  };

  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>{t('exportCharacter', { name: preset.name })}</DialogTitle>
        <DialogDescription>{t('exportCharacterDesc')}</DialogDescription>
      </DialogHeader>
      <Textarea readOnly value={exportString} rows={6} className="font-mono !text-xs" />
      <DialogFooter>
        <Button onClick={() => handleCopy(exportString)} className="w-full">
          <Copy className="mr-2 h-4 w-4" /> {t('copyToClipboard')}
        </Button>
      </DialogFooter>
    </DialogContent>
  );
}

function ImportDialog({ onImport, t }: { onImport: (preset: Preset) => void, t: (key: string) => string }) {
    const { toast } = useToast();
    const [importString, setImportString] = useState('');

    const handleImport = () => {
        if (!importString.trim()) {
            toast({ title: t('error'), description: t('toastImportErrorEmpty'), variant: "destructive" });
            return;
        }
        try {
            const decodedString = decodeURIComponent(atob(importString));
            const preset = JSON.parse(decodedString) as Preset;
            
            if (preset.name && preset.baseConfig) {
                onImport(preset);
                toast({ title: t('toastImportSuccess'), description: t('toastImportSuccessDesc', { name: preset.name }) });
            } else {
                throw new Error("Invalid preset format.");
            }
        } catch (error) {
            console.error("Import failed:", error);
            toast({ title: t('toastImportFailed'), description: t('toastImportFailedDesc'), variant: "destructive" });
        }
    };

    return (
        <DialogContent>
            <DialogHeader>
                <DialogTitle>{t('importCharacter')}</DialogTitle>
                <DialogDescription>{t('importCharacterDesc')}</DialogDescription>
            </DialogHeader>
            <Textarea 
                value={importString}
                onChange={(e) => setImportString(e.target.value)}
                placeholder={t('importCharacterPlaceholder')}
                rows={6} 
                className="font-mono !text-xs" 
            />
            <DialogFooter>
                <DialogClose asChild>
                    <Button variant="outline">{t('cancel')}</Button>
                </DialogClose>
                 <DialogClose asChild>
                    <Button onClick={handleImport}>{t('importCharacter')}</Button>
                 </DialogClose>
            </DialogFooter>
        </DialogContent>
    );
}

const PRESETS_STORAGE_KEY = 'character_presets';

export default function GalleryClient() {
  const { toast } = useToast();
  const { t, setLanguage, currentLanguage } = useI18n();
  const [presets, setPresets] = useState<Preset[]>([]);
  const [carouselApis, setCarouselApis] = useState<Record<string, CarouselApi | undefined>>({});
  const router = useRouter();

  useEffect(() => {
    try {
      const storedPacks = localStorage.getItem(PRESETS_STORAGE_KEY);
      if (storedPacks) {
        setPresets(JSON.parse(storedPacks));
      }
    } catch (error) {
      console.error("Failed to load presets from localStorage", error);
      toast({ title: t('error'), description: t('toastLoadError'), variant: "destructive" });
      setPresets([]);
    }
  }, [toast, t]);

  const handleDeletePreset = (packNameToDelete: string) => {
    const updatedPacks = presets.filter(p => p.name !== packNameToDelete);
    localStorage.setItem(PRESETS_STORAGE_KEY, JSON.stringify(updatedPacks));
    setPresets(updatedPacks);
    toast({ title: t('toastDeleted'), description: t('toastDeletedDesc', { name: packNameToDelete })});
  };

  const handleEditCharacter = (presetName: string) => {
    router.push(`/gallery/edit?character=${encodeURIComponent(presetName)}`);
  };

  const handleLoadImageInCreator = (presetName: string) => {
    const api = carouselApis[presetName];
    const imageIndex = api ? api.selectedScrollSnap() : 0;
    router.push(`/creator?load=${encodeURIComponent(presetName)}&imageIndex=${imageIndex}`);
  };

  const handleStoryUpdate = (presetName: string, newStory: string) => {
    const updatedPresets = presets.map(p => 
      p.name === presetName ? { ...p, story: newStory } : p
    );
    setPresets(updatedPresets);
    localStorage.setItem(PRESETS_STORAGE_KEY, JSON.stringify(updatedPresets));
  };
  
  const handleImportPreset = (newPreset: Preset) => {
    const existingIndex = presets.findIndex(p => p.name === newPreset.name);
    let updatedPresets;
    if (existingIndex > -1) {
        updatedPresets = [...presets];
        updatedPresets[existingIndex] = newPreset;
    } else {
        updatedPresets = [...presets, newPreset];
    }
    setPresets(updatedPresets);
    localStorage.setItem(PRESETS_STORAGE_KEY, JSON.stringify(updatedPresets));
  };
  
  const toggleLanguage = () => {
    setLanguage(currentLanguage === 'en' ? 'es' : 'en');
  }

  return (
    <div className="container mx-auto max-w-6xl p-4 font-body">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center">
            <Link href="/">
            <Button variant="ghost" size="icon" className="mr-2">
                <ArrowLeft />
            </Button>
            </Link>
            <h1 className="text-2xl uppercase">{t('characterGallery')}</h1>
        </div>
        <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={toggleLanguage} title={t('toggleLanguage')}><Languages /></Button>
            <Dialog>
                <DialogTrigger asChild>
                    <Button variant="outline"><Import className="mr-2 h-4 w-4" /> {t('import')}</Button>
                </DialogTrigger>
                <ImportDialog onImport={handleImportPreset} t={t} />
            </Dialog>
            <Link href="/creator">
                <Button>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    {t('newCharacter')}
                </Button>
            </Link>
        </div>
      </div>

      {presets.length > 0 ? (
        <div className="grid grid-cols-1 justify-items-center md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {presets.map(preset => (
             <Card key={preset.name} className="flex flex-col w-full max-w-sm">
              <CardHeader>
                  <CardTitle>{preset.name}</CardTitle>
                  <CardDescription className="text-xs pt-2 line-clamp-2">{preset.story || t('noStory')}</CardDescription>
              </CardHeader>
              <CardContent className="flex-grow flex items-center justify-center bg-black/20 p-0">
                  <Carousel className="w-full" setApi={(api) => setCarouselApis(prev => ({...prev, [preset.name]: api}))}>
                    <CarouselContent>
                      {preset.images && preset.images.length > 0 ? (
                        preset.images.map((img, index) => {
                          if (!img || !img.url) return null; // FIX: Prevent rendering if image or url is invalid
                          return (
                            <CarouselItem key={index}>
                              <div className="p-1 flex items-center justify-center h-[250px]">
                                <Image src={img.url} alt={`${preset.name} - Image ${index + 1}`} width={250} height={250} className="object-contain max-h-full w-auto"/>
                              </div>
                            </CarouselItem>
                          )
                        })
                      ) : (
                        <CarouselItem>
                          <div className="flex items-center justify-center h-[250px] text-center text-muted-foreground text-sm p-8">
                            <ImageIcon className="mx-auto mb-2 h-10 w-10"/>
                            <p>{t('noImage')}</p>
                          </div>
                        </CarouselItem>
                      )}
                    </CarouselContent>
                    {preset.images && preset.images.length > 1 && (
                      <>
                        <CarouselPrevious className="absolute left-2" />
                        <CarouselNext className="absolute right-2" />
                      </>
                    )}
                  </Carousel>
              </CardContent>
              <CardFooter className="grid grid-cols-6 gap-1 mt-auto p-2 border-t-3">
                  <Button variant="destructive" size="icon" onClick={() => handleDeletePreset(preset.name)}>
                    <Trash2 className="h-4 w-4"/>
                  </Button>
                  <Button variant="outline" size="icon" onClick={() => handleEditCharacter(preset.name)}>
                    <Pencil className="h-4 w-4"/>
                  </Button>
                  <Dialog>
                      <DialogTrigger asChild>
                          <Button variant="outline" size="icon"><Bot className="h-4 w-4"/></Button>
                      </DialogTrigger>
                      <StoryDialog preset={preset} onStoryUpdate={handleStoryUpdate} t={t} />
                  </Dialog>
                  <Dialog>
                      <DialogTrigger asChild>
                           <Button variant="outline" size="icon"><FileText className="h-4 w-4"/></Button>
                      </DialogTrigger>
                      <PromptDialog preset={preset} t={t} />
                  </Dialog>
                   <Dialog>
                      <DialogTrigger asChild>
                           <Button variant="outline" size="icon"><Share2 className="h-4 w-4"/></Button>
                      </DialogTrigger>
                      <ExportDialog preset={preset} t={t} />
                  </Dialog>
                  <Button size="icon" onClick={() => handleLoadImageInCreator(preset.name)} title={t('editImagePrompt')}>
                      <Wand2 className="h-4 w-4" />
                  </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 border-3 border-dashed border-border">
          <h2 className="text-xl uppercase">{t('noCharactersFound')}</h2>
          <p className="text-muted-foreground mt-2">{t('noCharactersFoundDesc')}</p>
          <Link href="/creator">
            <Button className="mt-4">{t('createACharacter')}</Button>
          </Link>
        </div>
      )}
    </div>
  );
}
