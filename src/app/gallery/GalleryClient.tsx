
'use client';

import { useState, useCallback } from 'react';
import type { Preset } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { ArrowLeft, Trash2, ImageIcon, Bot, FileText, Wand2, Copy, Loader, Languages, PlusCircle, Pencil, Share2, Import, Globe, User, AlertTriangle } from 'lucide-react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, type CarouselApi } from '@/components/ui/carousel';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from '@/components/ui/dialog';
import { generateStory } from '@/ai/flows/generate-story-flow';
import { translateText } from '@/ai/flows/translate-text-flow';
import { improvePrompt } from '@/ai/flows/improve-prompt';
import { useApiKey } from '@/hooks/useApiKey';
import { resolvePrompt } from '@/lib/prompt-resolver';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useI18n } from '@/lib/i18n.tsx';
import { useCharacterPresets } from '@/hooks/useCharacterPresets';
import { Skeleton } from '@/components/ui/skeleton';
import { isFirebaseConfigured } from '@/lib/firebase';
import { cn } from '@/lib/utils';


function PromptDialog({ preset, t }: { preset: Preset, t: (key: string) => string }) {
    const { toast } = useToast();
    const { apiKey, isLoaded } = useApiKey();
    const [isImproving, setIsImproving] = useState(false);
    const [improvedPrompt, setImprovedPrompt] = useState('');
    const originalPrompt = resolvePrompt(preset.baseConfig);

    const handleImprovePrompt = async () => {
        if (!apiKey) {
            toast({ title: t('error'), description: t('toastApiKeyMissing'), variant: 'destructive'});
            return;
        }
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

                <Button onClick={handleImprovePrompt} disabled={isImproving || !isLoaded || !apiKey} className="w-full">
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

function StoryDialog({ preset, onStoryUpdate, t }: { preset: Preset, onStoryUpdate: (presetId: string, newStory: string) => void, t: (key: string) => string }) {
  const [story, setStory] = useState(preset.story || '');
  const [translatedStory, setTranslatedStory] = useState('');
  const [targetLanguage, setTargetLanguage] = useState('Spanish');
  const [isGeneratingStory, setIsGeneratingStory] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const { toast } = useToast();
  const { apiKey, isLoaded } = useApiKey();
  const generatedPrompt = resolvePrompt(preset.baseConfig);

  useState(() => {
    setStory(preset.story || '');
    setTranslatedStory('');
  });
  
  const languageOptions = [
      { value: 'Spanish', label: 'Spanish' },
      { value: 'French', label: 'French' },
      { value: 'Japanese', label: 'Japanese' },
      { value: 'German', label: 'German' },
  ];

  const handleGenerateStory = async () => {
    if (!apiKey) {
        toast({ title: t('error'), description: t('toastApiKeyMissing'), variant: 'destructive'});
        return;
    }
    setIsGeneratingStory(true);
    setStory('');
    setTranslatedStory('');
    try {
      const { story } = await generateStory({ prompt: generatedPrompt, characterName: preset.name });
      setStory(story);
      onStoryUpdate(preset.id!, story);
    } catch (error) {
      console.error('Failed to generate story:', error);
      toast({ title: t('error'), description: t('toastStoryError'), variant: 'destructive'});
    } finally {
      setIsGeneratingStory(false);
    }
  };
  
  const handleTranslateStory = async () => {
    if (!story || !apiKey) {
        if (!apiKey) toast({ title: t('error'), description: t('toastApiKeyMissing'), variant: 'destructive'});
        return;
    }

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
        <Button onClick={handleGenerateStory} disabled={isGeneratingStory || !isLoaded || !apiKey} className="w-full shrink-0">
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
          <Select onValuechange={setTargetLanguage} defaultValue={targetLanguage}>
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
          <Button onClick={handleTranslateStory} disabled={isTranslating || !isLoaded || !apiKey} size="sm" variant="outline" className="flex-1 h-9">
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
            toast({ title: t('error'), description: t('toastImportFailed'), variant: "destructive" });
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
                    <Button onClick={handleImport}>{t('import')}</Button>
                 </DialogClose>
            </DialogFooter>
        </DialogContent>
    );
}


function CharacterCard({
  preset,
  onDelete,
  onEdit,
  onTogglePublic,
  onLoadInCreator,
  onStoryUpdate,
  t
}: {
  preset: Preset;
  onDelete: (id: string) => void;
  onEdit: (id: string) => void;
  onTogglePublic: (preset: Preset) => void;
  onLoadInCreator: (id: string, imageIndex: number) => void;
  onStoryUpdate: (id: string, story: string) => void;
  t: (key: string, options?: any) => string;
}) {
  const [api, setApi] = useState<CarouselApi>();

  const handleLoad = () => {
    const imageIndex = api ? api.selectedScrollSnap() : 0;
    onLoadInCreator(preset.id!, imageIndex);
  };
  
  const handleEdit = () => {
    onEdit(preset.id!);
  };

  return (
    <Card className="flex flex-col w-full max-w-sm overflow-hidden">
        <CardContent className="p-0 relative aspect-square flex-grow">
            <div className="absolute inset-0 w-full h-full">
                <Carousel className="w-full h-full" setApi={setApi}>
                    <CarouselContent>
                        {preset.images && preset.images.length > 0 ? (
                        preset.images.map((img, index) => {
                            if (!img || !img.url) return null;
                            return (
                            <CarouselItem key={index}>
                                <div className="relative h-full w-full">
                                    <Image src={img.url} alt={`${preset.name} - Image ${index + 1}`} fill className="object-cover"/>
                                </div>
                            </CarouselItem>
                            )
                        })
                        ) : (
                        <CarouselItem>
                            <div className="flex items-center justify-center h-full w-full text-center text-muted-foreground text-sm p-8 bg-muted">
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
            </div>
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/50 to-transparent p-4">
                <CardTitle className="text-primary-foreground drop-shadow-lg">{preset.name}</CardTitle>
                <CardDescription className="text-primary-foreground/80 text-xs pt-1 line-clamp-2 drop-shadow-md">{preset.story || t('noStory')}</CardDescription>
            </div>
        </CardContent>

        <CardFooter className="p-2 border-t-3 flex flex-col gap-1">
            <Button variant="outline" size="sm" onClick={handleEdit} className="w-full">
                <Pencil className="h-4 w-4 mr-2"/>
                {t('editCharacter')}
            </Button>
            <div className="grid grid-cols-3 gap-1 w-full">
                <Dialog>
                    <DialogTrigger asChild>
                        <Button variant="outline" size="icon" title={t('story')}><Bot className="h-4 w-4"/></Button>
                    </DialogTrigger>
                    <StoryDialog preset={preset} onStoryUpdate={onStoryUpdate} t={t} />
                </Dialog>
                 <Dialog>
                    <DialogTrigger asChild>
                        <Button variant="outline" size="icon" title={t('prompt')}><FileText className="h-4 w-4"/></Button>
                    </DialogTrigger>
                    <PromptDialog preset={preset} t={t} />
                </Dialog>
                 <Dialog>
                    <DialogTrigger asChild>
                        <Button variant="outline" size="icon" title={t('export')}><Share2 className="h-4 w-4"/></Button>
                    </DialogTrigger>
                    <ExportDialog preset={preset} t={t} />
                </Dialog>
                
                <Button 
                    variant="outline"
                    size="icon" 
                    onClick={() => onTogglePublic(preset)}
                    className={cn(preset.isPublic ? 'text-primary' : '')}
                    title={preset.isPublic ? t('makePublic') : t('makePrivate')}
                >
                    <Globe className="h-4 w-4"/>
                </Button>
                <Button variant="outline" size="icon" onClick={handleLoad} title={t('editImagePrompt')}>
                    <Wand2 className="h-4 w-4" />
                </Button>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="destructive" size="icon" title={t('delete')}>
                      <Trash2 className="h-4 w-4"/>
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>{t('areYouSure')}</DialogTitle>
                      <DialogDescription>
                        {t('areYouSureDesc', {name: preset.name})}
                      </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                      <DialogClose asChild>
                        <Button variant="outline">{t('cancel')}</Button>
                      </DialogClose>
                      <DialogClose asChild>
                        <Button variant="destructive" onClick={() => onDelete(preset.id!)}>{t('delete')}</Button>
                      </DialogClose>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
            </div>
        </CardFooter>
    </Card>
  );
}


export default function GalleryClient() {
  const { toast } = useToast();
  const { t, setLanguage, currentLanguage } = useI18n();
  const { presets, loading, error, addPreset, updatePreset, deletePreset } = useCharacterPresets();
  const router = useRouter();

  const handleDeletePreset = (id: string) => {
    deletePreset(id).then(() => {
        toast({ title: t('toastDeleted'), description: t('toastDeletedDesc')});
    }).catch(e => {
        console.error("Failed to delete preset", e);
        toast({ title: t('error'), description: "Failed to delete character.", variant: 'destructive'});
    });
  };

  const handleEditCharacter = (id: string) => {
    router.push(`/gallery/edit?character=${encodeURIComponent(id)}`);
  };

  const handleLoadImageInCreator = useCallback((id: string, imageIndex: number) => {
    router.push(`/creator?load=${encodeURIComponent(id)}&imageIndex=${imageIndex}`);
  }, [router]);

  const handleStoryUpdate = (id: string, newStory: string) => {
    const preset = presets.find(p => p.id === id);
    if (preset) {
        updatePreset({ ...preset, story: newStory });
    }
  };
  
  const handleTogglePublic = (preset: Preset) => {
    if (!isFirebaseConfigured) {
        toast({ title: t('error'), description: 'This feature is only available in cloud mode.', variant: 'destructive' });
        return;
    }
    const updatedPreset = { ...preset, isPublic: !preset.isPublic };
    updatePreset(updatedPreset).then(() => {
      toast({
        title: t('toastPublicStatusChanged'),
        description: t('toastPublicStatusChangedDesc', { name: preset.name, status: updatedPreset.isPublic ? t('public') : t('private') })
      });
    });
  };

  const handleImportPreset = (newPreset: Preset) => {
    addPreset(newPreset);
    toast({ title: t('toastImportSuccess'), description: t('toastImportSuccessDesc', { name: newPreset.name }) });
  };
  
  const toggleLanguage = () => {
    setLanguage(currentLanguage === 'en' ? 'es' : 'en');
  }

  const renderContent = () => {
    if (loading) {
      return (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="w-full max-w-sm space-y-2">
              <Skeleton className="h-[250px] w-full" />
              <Skeleton className="h-20 w-full" />
            </div>
          ))}
        </div>
      );
    }
    
    if (error) {
        return (
            <Card className="col-span-full mt-4 bg-destructive/10 border-destructive">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <AlertTriangle />
                        {t('errorLoading', { entity: t('characters') })}
                    </CardTitle>
                    <CardDescription className="text-destructive-foreground/80">
                        {error.message}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <p className="text-sm">
                        Please check your internet connection and try again. If the problem persists, the service may be temporarily unavailable.
                    </p>
                </CardContent>
            </Card>
        )
    }

    if (presets.length > 0) {
      return (
        <div className="grid grid-cols-1 justify-items-center sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {presets.map(preset => (
            <CharacterCard
              key={preset.id}
              preset={preset}
              onDelete={handleDeletePreset}
              onEdit={handleEditCharacter}
              onTogglePublic={handleTogglePublic}
              onLoadInCreator={handleLoadImageInCreator}
              onStoryUpdate={handleStoryUpdate}
              t={t}
            />
          ))}
        </div>
      );
    }

    return (
      <div className="text-center py-16 border-3 border-dashed border-border">
        <h2 className="text-xl uppercase">{t('noCharactersFound')}</h2>
        <p className="text-muted-foreground mt-2">{t('noCharactersFoundDesc')}</p>
        <Link href="/creator">
          <Button className="mt-4">{t('createACharacter')}</Button>
        </Link>
      </div>
    );
  };

  return (
    <div className="container mx-auto max-w-7xl p-4 font-body">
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
            <Link href="/profile">
                <Button variant="outline"><User className="mr-2 h-4 w-4" /> {t('profile')}</Button>
            </Link>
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
      {renderContent()}
    </div>
  );
}
