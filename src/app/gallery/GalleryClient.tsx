
'use client';

import { useState, useEffect } from 'react';
import type { Preset } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { ArrowLeft, Trash2, ImageIcon, Bot, FileText, Wand2, Copy, Loader, Languages } from 'lucide-react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { generateStory } from '@/ai/flows/generate-story-flow';
import { translateText } from '@/ai/flows/translate-text-flow';
import { improvePrompt } from '@/ai/flows/improve-prompt';
import { resolvePrompt } from '@/lib/prompt-resolver';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';


const PRESETS_STORAGE_KEY = 'character_presets';

function PromptDialog({ preset }: { preset: Preset }) {
    const { toast } = useToast();
    const [isImproving, setIsImproving] = useState(false);
    const [improvedPrompt, setImprovedPrompt] = useState('');
    const originalPrompt = resolvePrompt(preset.config);

    const handleImprovePrompt = async () => {
        setIsImproving(true);
        setImprovedPrompt('');
        try {
            const result = await improvePrompt({ prompt: originalPrompt });
            setImprovedPrompt(result.refinedPrompt);
        } catch (error) {
            console.error('Failed to improve prompt:', error);
            toast({ title: 'Error', description: 'Could not improve the prompt.', variant: 'destructive'});
        } finally {
            setIsImproving(false);
        }
    };
    
    const handleCopy = (text: string) => {
        if(!text) return;
        navigator.clipboard.writeText(text);
        toast({ title: 'Copied to clipboard!' });
    };

    return (
        <DialogContent className="font-body w-[95vw] max-w-2xl max-h-[90vh] flex flex-col">
            <DialogHeader>
                <DialogTitle>Character Prompt</DialogTitle>
                <DialogDescription>View the original prompt and use AI to improve it.</DialogDescription>
            </DialogHeader>
            <ScrollArea className="flex-1 min-h-0 pr-4 -mr-4">
                <div className="space-y-4 py-4">
                    <div>
                        <h3 className="text-sm uppercase mb-2 text-muted-foreground">Original Prompt</h3>
                        <div className="relative p-3 border-3 rounded bg-muted/30">
                            <p className="text-xs whitespace-pre-wrap">{originalPrompt}</p>
                             <Button size="icon" variant="ghost" className="absolute top-1 right-1 h-7 w-7" onClick={() => handleCopy(originalPrompt)}>
                                <Copy className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>

                    <Button onClick={handleImprovePrompt} disabled={isImproving} className="w-full">
                        {isImproving ? <Loader className="animate-spin mr-2 h-4 w-4" /> : <Wand2 className="mr-2 h-4 w-4" />}
                        {isImproving ? 'Improving...' : 'Improve with AI'}
                    </Button>

                    {(isImproving || improvedPrompt) && (
                         <div>
                            <h3 className="text-sm uppercase mb-2 text-muted-foreground">Improved Prompt</h3>
                            {isImproving && <p className="text-xs text-center animate-pulse">Generating...</p>}
                            {improvedPrompt && (
                                <div className="relative p-3 border-3 rounded bg-muted/30">
                                    <p className="text-xs whitespace-pre-wrap">{improvedPrompt}</p>
                                    <Button size="icon" variant="ghost" className="absolute top-1 right-1 h-7 w-7" onClick={() => handleCopy(improvedPrompt)}>
                                        <Copy className="h-4 w-4" />
                                    </Button>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </ScrollArea>
             <DialogFooter className="!mt-auto pt-4 border-t-3 border-border">
                <DialogClose asChild>
                    <Button variant="outline" className="w-full">Close</Button>
                </DialogClose>
            </DialogFooter>
        </DialogContent>
    )
}

function StoryDialog({ preset, onStoryUpdate }: { preset: Preset, onStoryUpdate: (presetName: string, newStory: string) => void }) {
  const [story, setStory] = useState(preset.story || '');
  const [translatedStory, setTranslatedStory] = useState('');
  const [targetLanguage, setTargetLanguage] = useState('Spanish');
  const [isGeneratingStory, setIsGeneratingStory] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const { toast } = useToast();
  const generatedPrompt = resolvePrompt(preset.config);
  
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
      const result = await generateStory({ prompt: generatedPrompt });
      setStory(result.story);
      onStoryUpdate(preset.name, result.story); // Update parent state
    } catch (error) {
      console.error('Failed to generate story:', error);
      toast({ title: 'Error', description: 'Could not write a story for this character.', variant: 'destructive'});
    } finally {
      setIsGeneratingStory(false);
    }
  };
  
  const handleTranslateStory = async () => {
    if (!story) return;
    setIsTranslating(true);
    setTranslatedStory('');
    try {
      const result = await translateText({ text: story, targetLanguage });
      setTranslatedStory(result.translatedText);
    } catch (error) {
      console.error('Failed to translate story:', error);
      toast({ title: 'Error', description: 'Could not translate the story.', variant: 'destructive'});
    } finally {
      setIsTranslating(false);
    }
  };
  
  const handleCopy = (text: string) => {
    if(!text) return;
    navigator.clipboard.writeText(text);
    toast({ title: 'Copied to clipboard!' });
  };

  return (
    <DialogContent className="font-body w-[95vw] max-w-2xl max-h-[90vh] flex flex-col">
      <DialogHeader>
        <DialogTitle>Story: {preset.name}</DialogTitle>
        <DialogDescription>Generate or view the backstory for your character.</DialogDescription>
      </DialogHeader>
      <div className="flex-1 min-h-0 flex flex-col gap-4 py-4">
        <Button onClick={handleGenerateStory} disabled={isGeneratingStory} className="w-full shrink-0">
          {isGeneratingStory ? <Loader className="animate-spin mr-2" /> : <Bot className="mr-2 h-4 w-4" />}
          {isGeneratingStory ? 'Generating...' : (story ? 'Regenerate Story' : 'Generate Story')}
        </Button>
        
        <ScrollArea className="flex-1 min-h-0 pr-4 -mr-4">
          <div className="space-y-4">
            {(isGeneratingStory || story) && (
              <div className="space-y-4">
                  {isGeneratingStory && !story && <p className="text-sm text-center animate-pulse">Writing a story...</p>}
                {story && (
                    <div className="relative p-4 border-3 rounded bg-muted/30 space-y-2">
                        <p className="text-xs whitespace-pre-wrap flex-1">{story}</p>
                        <div className="flex justify-end gap-2 mt-2 pt-2 border-t border-border">
                          <Button size="icon" variant="ghost" className="shrink-0 h-8 w-8" onClick={() => handleCopy(story)}>
                            <Copy className="h-4 w-4" />
                          </Button>
                          <Select onValueChange={setTargetLanguage} defaultValue={targetLanguage}>
                                <SelectTrigger className="w-[150px] !text-xs h-8">
                                    <Languages className="h-3 w-3 mr-1"/>
                                    <SelectValue placeholder="Language" />
                                </SelectTrigger>
                                <SelectContent>
                                    {languageOptions.map(lang => (
                                        <SelectItem key={lang.value} value={lang.value} className="!text-xs">
                                            {lang.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                          <Button onClick={handleTranslateStory} disabled={isTranslating} size="sm" variant="outline" className="h-8">
                            {isTranslating ? <Loader className="animate-spin h-4 w-4" /> : 'Translate'}
                          </Button>
                        </div>
                    </div>
                )}

                {(isTranslating || translatedStory) && (
                  <div className="relative p-4 border-3 rounded bg-muted/30">
                    {isTranslating && !translatedStory && <p className="text-sm text-center animate-pulse">Translating...</p>}
                    {translatedStory && <p className="text-xs whitespace-pre-wrap">{translatedStory}</p>}
                    <Button size="icon" variant="ghost" className="absolute top-2 right-2 h-8 w-8" onClick={() => handleCopy(translatedStory)}>
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>
        </ScrollArea>
      </div>
      <DialogFooter className="!mt-auto pt-4 border-t-3 border-border">
        <DialogClose asChild>
          <Button variant="outline" className="w-full">Close</Button>
        </DialogClose>
      </DialogFooter>
    </DialogContent>
  );
}

function CharacterActionsDialog({ preset, onStoryUpdate }: { preset: Preset, onStoryUpdate: (presetName: string, newStory: string) => void }) {
    const { toast } = useToast();

    const handleCopy = (text: string) => {
        if(!text) return;
        navigator.clipboard.writeText(text);
        toast({ title: 'Copied to clipboard!' });
    };
    
    return (
        <DialogContent className="font-body w-[95vw] max-w-md">
            <DialogHeader>
                <DialogTitle>{preset.name}</DialogTitle>
                <DialogDescription>Manage your character's story and prompt.</DialogDescription>
            </DialogHeader>
            <div className="grid grid-cols-1 gap-4 py-4">
                <Dialog>
                    <DialogTrigger asChild>
                        <Button variant="outline" className="justify-start"><Bot className="mr-2 h-4 w-4"/> View / Generate Story</Button>
                    </DialogTrigger>
                    <StoryDialog preset={preset} onStoryUpdate={onStoryUpdate} />
                </Dialog>
                <Dialog>
                    <DialogTrigger asChild>
                        <Button variant="outline" className="justify-start"><FileText className="mr-2 h-4 w-4"/> View / Improve Prompt</Button>
                    </DialogTrigger>
                    <PromptDialog preset={preset} />
                </Dialog>
                {preset.seed && (
                  <div className="space-y-2">
                    <label className="text-xs uppercase text-muted-foreground">Image Seed</label>
                    <div className="flex items-center gap-2">
                      <Input readOnly value={preset.seed} className="!text-sm" />
                      <Button size="icon" variant="outline" onClick={() => handleCopy(preset.seed!)}>
                          <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )}
            </div>
        </DialogContent>
    );
}


export default function GalleryClient() {
  const { toast } = useToast();
  const [presets, setPresets] = useState<Preset[]>([]);
  const router = useRouter();

  useEffect(() => {
    try {
      const storedPacks = localStorage.getItem(PRESETS_STORAGE_KEY);
      if (storedPacks) {
        setPresets(JSON.parse(storedPacks));
      }
    } catch (error) {
      console.error("Failed to load presets from localStorage", error);
      toast({ title: "Error", description: "Could not load characters from your browser.", variant: "destructive" });
      setPresets([]);
    }
  }, [toast]);

  const handleDeletePreset = (packNameToDelete: string) => {
    const updatedPacks = presets.filter(p => p.name !== packNameToDelete);
    localStorage.setItem(PRESETS_STORAGE_KEY, JSON.stringify(updatedPacks));
    setPresets(updatedPacks);
    toast({ title: 'Deleted!', description: `Character "${packNameToDelete}" was deleted.`});
  };

  const handleLoadCharacter = (preset: Preset) => {
    localStorage.setItem('active_character_to_load', preset.name);
    router.push('/');
  };

  const handleStoryUpdate = (presetName: string, newStory: string) => {
    const updatedPresets = presets.map(p => 
      p.name === presetName ? { ...p, story: newStory } : p
    );
    setPresets(updatedPresets);
    localStorage.setItem(PRESETS_STORAGE_KEY, JSON.stringify(updatedPresets));
  };

  return (
    <div className="container mx-auto max-w-6xl p-4 font-body">
      <div className="flex items-center mb-4">
        <Link href="/" passHref>
          <Button variant="ghost" size="icon" className="mr-2">
            <ArrowLeft />
          </Button>
        </Link>
        <h1 className="text-2xl uppercase">Character Gallery</h1>
      </div>

      {presets.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {presets.map(preset => (
             <Dialog key={preset.name}>
                <Card className="flex flex-col">
                <CardHeader>
                    <CardTitle>{preset.name}</CardTitle>
                    <CardDescription className="text-xs pt-2 line-clamp-2">{preset.story || 'No story generated yet.'}</CardDescription>
                </CardHeader>
                <CardContent className="flex-grow flex items-center justify-center bg-black/20">
                    {preset.image ? (
                    <Image src={preset.image} alt={preset.name} width={250} height={250} className="object-contain max-h-[250px] w-auto"/>
                    ) : (
                    <div className="text-center text-muted-foreground text-sm p-8">
                        <ImageIcon className="mx-auto mb-2 h-10 w-10"/>
                        <p>No Image</p>
                    </div>
                    )}
                </CardContent>
                <CardFooter className="flex justify-between mt-auto p-2 border-t-3">
                    <Button variant="destructive" size="icon" onClick={() => handleDeletePreset(preset.name)}>
                      <Trash2 className="h-4 w-4"/>
                    </Button>
                    <div className="flex gap-2">
                         <DialogTrigger asChild>
                            <Button size="sm" variant="outline"><Bot className="h-4 w-4 mr-1"/> Actions</Button>
                        </DialogTrigger>
                        <Button size="sm" onClick={() => handleLoadCharacter(preset)}>
                            Load
                        </Button>
                    </div>
                </CardFooter>
                </Card>
                <CharacterActionsDialog preset={preset} onStoryUpdate={handleStoryUpdate} />
            </Dialog>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 border-3 border-dashed border-border">
          <h2 className="text-xl uppercase">No Characters Found</h2>
          <p className="text-muted-foreground mt-2">You haven&apos;t saved any characters yet.</p>
          <Link href="/" passHref>
            <Button className="mt-4">Create a Character</Button>
          </Link>
        </div>
      )}
    </div>
  );
}

    