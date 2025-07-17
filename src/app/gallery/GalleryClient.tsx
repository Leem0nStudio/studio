
'use client';

import { useState, useCallback, useMemo, useEffect } from 'react';
import type { Preset, PublicPost } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { ArrowLeft, Trash2, Bot, FileText, Wand2, Copy, Loader, Languages, PlusCircle, Pencil, Share2, Import, Globe, User, AlertTriangle, Store } from 'lucide-react';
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
import { useAuth, isFirebaseConfigured, firestore } from '@/lib/firebase';
import { cn } from '@/lib/utils';
import { CharacterCard } from '@/components/character/CharacterCard';
import { useRouter } from 'next/navigation';
import { FloatingActionMenu } from '@/components/character/FloatingActionMenu';
import { TikTokIcon, InstagramIcon, XIcon } from '@/components/ui/social-icons';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useProStatus } from '@/hooks/useProStatus';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { analyzeCharacterTags } from '@/ai/flows/analyze-character-tags-flow';


function PromptDialog({ preset, t }: { preset: Preset, t: (key: string) => string }) {
    const { toast } = useToast();
    const { apiKey, isLoaded } = useApiKey();
    const [isImproving, setIsImproving] = useState(false);
    const [improvedPrompt, setImprovedPrompt] = useState('');
    const originalPrompt = resolvePrompt(preset.baseConfig);
    const { isPro } = useProStatus();

    const handleImprovePrompt = async () => {
        if (!apiKey) {
            toast({ title: t('error'), description: t('toastApiKeyMissing'), variant: 'destructive'});
            return;
        }
        if (!isPro) {
            toast({ title: t('proFeature'), description: t('proFeatureDesc'), variant: 'destructive'});
            return;
        }
        
        setIsImproving(true);
        setImprovedPrompt('');
        try {
            const { refinedPrompt } = await improvePrompt({ prompt: originalPrompt, apiKey });
            if (refinedPrompt?.trim()) {
                setImprovedPrompt(refinedPrompt);
            } else {
                 toast({ title: t('error'), description: t('toastPromptImproveError'), variant: 'destructive'});
            }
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

                <Button onClick={handleImprovePrompt} disabled={isImproving || !isLoaded || !apiKey || !isPro} className="w-full">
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
  const { isPro } = useProStatus();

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
    if (!isPro) {
        toast({ title: t('proFeature'), description: t('proFeatureDesc'), variant: 'destructive'});
        return;
    }
    
    setIsGeneratingStory(true);
    setStory('');
    setTranslatedStory('');
    try {
      const { story } = await generateStory({ prompt: generatedPrompt, characterName: preset.name, apiKey });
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
     if (!isPro) {
        toast({ title: t('proFeature'), description: t('proFeatureDesc'), variant: 'destructive'});
        return;
    }

    setIsTranslating(true);
    setTranslatedStory('');
    try {
      const { translatedText } = await translateText({ text: story, targetLanguage, apiKey });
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
        <Button onClick={handleGenerateStory} disabled={isGeneratingStory || !isLoaded || !apiKey || !isPro} className="w-full shrink-0">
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
          <Button onClick={handleTranslateStory} disabled={isTranslating || !isLoaded || !apiKey || !isPro} size="sm" variant="outline" className="flex-1 h-9">
            {isTranslating ? <Loader className="h-4 w-4" /> : t('translate')}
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

function PublishDialog({ preset, user, t }: { preset: Preset; user: any; t: (key: string, options?: any) => string; }) {
  const { toast } = useToast();
  const [title, setTitle] = useState(preset.name);
  const [description, setDescription] = useState('');
  const [selectedImageUrl, setSelectedImageUrl] = useState('');
  const [isPublishing, setIsPublishing] = useState(false);
  const { apiKey, isLoaded } = useApiKey();
  
  const hasImages = preset.images && preset.images.length > 0 && !preset.images.some(img => img.url.includes('placehold.co'));
  
  useEffect(() => {
    setTitle(preset.name);
    setDescription('');
    if (hasImages) {
      setSelectedImageUrl(preset.images[0].url);
    } else {
      setSelectedImageUrl('');
    }
  }, [preset, hasImages]);


  const handlePublish = async () => {
    if (!apiKey) {
      toast({ title: t('error'), description: t('toastApiKeyMissing'), variant: 'destructive'});
      return;
    }
    if (!title.trim() || !selectedImageUrl) {
      toast({
        title: t('error'),
        description: t('toastPublishError'),
        variant: 'destructive',
      });
      return;
    }
    setIsPublishing(true);
    try {
      const { tags, isNsfw } = await analyzeCharacterTags({ characterConfig: preset.baseConfig, apiKey });

      const postData: Omit<PublicPost, 'id'> = {
        title,
        description,
        imageUrl: selectedImageUrl,
        originalPresetId: preset.id!,
        authorId: user.uid,
        authorName: user.displayName || 'Anonymous',
        characterData: preset,
        createdAt: serverTimestamp(),
        tags,
        isNsfw,
      };

      await addDoc(collection(firestore!, 'public-feed'), postData);

      toast({
        title: t('success'),
        description: t('toastPublishSuccessDesc', { name: title }),
      });
      
    } catch (error) {
      console.error("Publishing failed:", error);
      toast({
        title: t('error'),
        description: t('toastPublishFailed'),
        variant: 'destructive',
      });
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>{t('publishToFeed', { name: preset.name })}</DialogTitle>
        <DialogDescription>{t('publishToFeedDesc')}</DialogDescription>
      </DialogHeader>
      {!hasImages ? (
        <Alert variant="destructive" className="border-3">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>{t('noImagesFound')}</AlertTitle>
          <AlertDescription>{t('noImagesFoundDesc')}</AlertDescription>
        </Alert>
      ) : (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="post-title">{t('postTitle')}</Label>
            <Input id="post-title" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="post-description">{t('postDescription')}</Label>
            <Textarea id="post-description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder={t('postDescriptionPlaceholder')} />
          </div>
          <div className="space-y-2">
            <Label>{t('selectFeaturedImage')}</Label>
            <div className="grid grid-cols-3 gap-2 max-h-48 overflow-y-auto p-1 border-3">
              {preset.images.map((image, index) => (
                <div
                  key={index}
                  className={cn(
                    'cursor-pointer aspect-square border-2 p-1 rounded',
                    selectedImageUrl === image.url ? 'border-primary' : 'border-transparent'
                  )}
                  onClick={() => setSelectedImageUrl(image.url)}
                >
                  <img src={image.url} alt={`Image ${index + 1}`} className="object-cover w-full h-full rounded-sm" />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
      <DialogFooter>
        <DialogClose asChild>
          <Button variant="outline">{t('cancel')}</Button>
        </DialogClose>
        <DialogClose asChild>
            <Button onClick={handlePublish} disabled={isPublishing || !hasImages || !isLoaded || !apiKey}>
              {isPublishing && <Loader className="mr-2 h-4 w-4 animate-spin" />}
              {t('publish')}
            </Button>
        </DialogClose>
      </DialogFooter>
    </DialogContent>
  );
}


function GalleryCharacterActions({
    preset,
    user,
    onDelete,
    onEdit,
    onLoadInCreator,
    onStoryUpdate,
    t
  }: {
    preset: Preset;
    user: any;
    onDelete: (id: string) => void;
    onEdit: (id: string) => void;
    onLoadInCreator: (id: string) => void;
    onStoryUpdate: (id: string, story: string) => void;
    t: (key: string, options?: any) => string;
  }) {
    
    const { toast } = useToast();
    const characterUrl = typeof window !== 'undefined' ? `${window.location.origin}/character/${preset.id}` : '';

    const handleShare = (platform: 'tiktok' | 'instagram' | 'x' | 'link') => {
        const text = encodeURIComponent(`Check out this character I made: ${preset.name}! #CharacterEngine`);
        let url = '';
        switch(platform) {
            case 'tiktok':
                 toast({title: "Sharing to TikTok", description: "TikTok sharing is not directly supported via web links. Please share the link manually!", variant: "default"});
                 return;
            case 'instagram':
                toast({title: "Sharing to Instagram", description: "Please share the link manually on Instagram!", variant: "default"});
                return;
            case 'x':
                url = `https://twitter.com/intent/tweet?url=${encodeURIComponent(characterUrl)}&text=${text}`;
                break;
            case 'link':
                navigator.clipboard.writeText(characterUrl);
                toast({ title: t('toastCopied'), description: "Character link copied!"});
                return;
        }
        window.open(url, '_blank');
    };

    const actionButtons = [
        {
            id: 'edit',
            icon: Pencil,
            title: t('editCharacter'),
            dialog: false,
            action: () => onEdit(preset.id!),
        },
        {
            id: 'story',
            icon: Bot,
            title: t('story'),
            dialog: true,
            content: <StoryDialog preset={preset} onStoryUpdate={onStoryUpdate} t={t} />,
        },
        {
            id: 'prompt',
            icon: FileText,
            title: t('prompt'),
            dialog: true,
            content: <PromptDialog preset={preset} t={t} />,
        },
        {
            id: 'loadInCreator',
            icon: Wand2,
            title: t('editImagePrompt'),
            dialog: false,
            action: () => onLoadInCreator(preset.id!),
        },
        {
            id: 'publish',
            icon: Globe,
            title: t('publish'),
            dialog: true,
            content: <PublishDialog preset={preset} user={user} t={t} />,
            disabled: !isFirebaseConfigured,
        },
        {
            id: 'delete',
            icon: Trash2,
            title: t('delete'),
            dialog: true,
            destructive: true,
            content: (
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
            ),
        }
    ];

    const shareButtons = [
        { id: 'tiktok', icon: TikTokIcon, action: () => handleShare('tiktok') },
        { id: 'instagram', icon: InstagramIcon, action: () => handleShare('instagram') },
        { id: 'x', icon: XIcon, action: () => handleShare('x') },
        { id: 'link', icon: Share2, action: () => handleShare('link') },
    ];
    
    return <FloatingActionMenu actionButtons={actionButtons} shareButtons={shareButtons} />;
}


export default function GalleryClient() {
  const { toast } = useToast();
  const { t, setLanguage, currentLanguage } = useI18n();
  const { presets, loading, error, addPreset, updatePreset, deletePreset } = useCharacterPresets();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [activeTab, setActiveTab] = useState('all');
  
  // Redirect to login if not authenticated and auth is not loading.
  useEffect(() => {
    if (!authLoading && !user && isFirebaseConfigured) {
      router.replace('/login');
    }
  }, [user, authLoading, router]);
  
  const collections = useMemo(() => {
    const colls = new Set(presets.map(p => p.collection).filter(Boolean));
    return ['all', ...Array.from(colls as Set<string>)];
  }, [presets]);

  const filteredPresets = useMemo(() => {
    if (activeTab === 'all') {
      return presets;
    }
    return presets.filter(p => p.collection === activeTab);
  }, [presets, activeTab]);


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

  const handleLoadImageInCreator = useCallback((id: string) => {
    router.push(`/creator?load=${encodeURIComponent(id)}`);
  }, [router]);

  const handleStoryUpdate = (id: string, newStory: string) => {
    const preset = presets.find(p => p.id === id);
    if (preset) {
        updatePreset({ ...preset, story: newStory });
    }
  };

  const handleImportPreset = (newPreset: Preset) => {
    addPreset(newPreset);
    toast({ title: t('toastImportSuccess'), description: t('toastImportSuccessDesc', { name: newPreset.name }) });
  };
  
  const toggleLanguage = () => {
    setLanguage(currentLanguage === 'en' ? 'es' : 'en');
  }

  const renderContent = () => {
    if (loading || authLoading) {
      return (
        <div className="columns-1 sm:columns-2 md:columns-3 lg:columns-4 gap-4 space-y-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="inline-block w-full break-inside-avoid-column">
                <Skeleton className="aspect-[3/4] w-full" />
            </div>
          ))}
        </div>
      );
    }
    
    if (error) {
        return (
            <Alert variant="destructive" className="mt-4 border-3">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>{t('errorLoading', { entity: t('characters') })}</AlertTitle>
              <AlertDescription>
                {error.message}
                 <p className="text-sm mt-4">
                    Please check your internet connection and try again. If the problem persists, the service may be temporarily unavailable.
                </p>
              </AlertDescription>
            </Alert>
        )
    }

    if (presets.length === 0) {
       return (
        <div className="text-center py-16 border-3 border-dashed border-border">
            <h2 className="text-xl uppercase">{t('noCharactersFound')}</h2>
            <p className="text-muted-foreground mt-2">{t('noCharactersFoundDesc')}</p>
            <Link href="/creator">
            <Button className="mt-4">{t('createACharacter')}</Button>
            </Link>
        </div>
       );
    }

    if (filteredPresets.length > 0) {
      return (
        <div className="columns-1 sm:columns-2 md:columns-3 lg:columns-4 gap-4 space-y-4">
          {filteredPresets.map(preset => (
            <CharacterCard
              key={preset.id}
              preset={preset}
            >
                <GalleryCharacterActions
                    preset={preset}
                    user={user}
                    onDelete={handleDeletePreset}
                    onEdit={handleEditCharacter}
                    onLoadInCreator={handleLoadImageInCreator}
                    onStoryUpdate={handleStoryUpdate}
                    t={t}
                />
            </CharacterCard>
          ))}
        </div>
      );
    }

    return (
      <div className="text-center py-16 border-3 border-dashed border-border">
        <h2 className="text-xl uppercase">{t('noCharactersInCollection')}</h2>
        <p className="text-muted-foreground mt-2">{t('noCharactersInCollectionDesc', {collection: activeTab})}</p>
      </div>
    );
  };

  return (
    <div className="container mx-auto max-w-7xl p-4 font-body">
      <header className="flex flex-wrap items-center justify-between gap-4 mb-4">
        <div className="flex items-center">
            <Link href="/">
            <Button variant="ghost" size="icon" className="mr-2">
                <ArrowLeft />
            </Button>
            </Link>
            <h1 className="text-xl sm:text-2xl uppercase">{t('characterGallery')}</h1>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
            <Button variant="ghost" size="icon" onClick={toggleLanguage} title={t('toggleLanguage')}><Languages /></Button>
            <Link href="/profile">
                <Button variant="outline" size="sm"><User className="mr-0 sm:mr-2 h-4 w-4" /> <span className="hidden sm:inline">{t('profile')}</span></Button>
            </Link>
            <Dialog>
                <DialogTrigger asChild>
                    <Button variant="outline" size="sm"><Import className="mr-0 sm:mr-2 h-4 w-4" /> <span className="hidden sm:inline">{t('import')}</span></Button>
                </DialogTrigger>
                <ImportDialog onImport={handleImportPreset} t={t} />
            </Dialog>
            <Link href="/store">
                <Button variant="outline" size="sm"><Store className="mr-0 sm:mr-2 h-4 w-4" /> <span className="hidden sm:inline">{t('store')}</span></Button>
            </Link>
            <Link href="/creator">
                <Button size="sm">
                    <PlusCircle className="mr-0 sm:mr-2 h-4 w-4" />
                    <span className="hidden sm:inline">{t('newCharacter')}</span>
                </Button>
            </Link>
        </div>
      </header>
      
      {collections.length > 1 && (
        <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-4">
            <TabsList className="flex flex-wrap h-auto">
                {collections.map(collection => (
                    <TabsTrigger key={collection} value={collection}>
                        {collection === 'all' ? t('allCharacters') : collection}
                    </TabsTrigger>
                ))}
            </TabsList>
        </Tabs>
      )}

      {renderContent()}
    </div>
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
