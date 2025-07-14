
'use client';

import { useState, useEffect, useRef } from 'react';
import type { Preset } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { ArrowLeft, Trash2, ImageIcon, Bot, FileText, Wand2, Copy, Loader, Languages, PlusCircle, Pencil, Upload, Share2, Import } from 'lucide-react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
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

function EditDialog({ preset, onPresetUpdate }: { preset: Preset, onPresetUpdate: (originalName: string, updatedPreset: Preset) => void }) {
    const { toast } = useToast();
    const [name, setName] = useState(preset.name);
    const [seed, setSeed] = useState(preset.seed || '');
    const [image, setImage] = useState(preset.image);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                setImage(e.target?.result as string);
                toast({ title: 'Image Loaded!' });
            };
            reader.onerror = () => {
                toast({ title: 'Error!', description: 'Failed to read the file.', variant: 'destructive' });
            }
            reader.readAsDataURL(file);
        }
        event.target.value = '';
    };

    const triggerFileSelect = () => {
        fileInputRef.current?.click();
    };

    const handleSaveChanges = () => {
        if (!name.trim()) {
            toast({ title: 'Error', description: 'Character name cannot be empty.', variant: 'destructive' });
            return;
        }
        const updatedPreset = { ...preset, name: name.trim(), seed, image };
        onPresetUpdate(preset.name, updatedPreset);
        toast({ title: 'Character Updated!', description: `"${name}" has been saved.` });
    };

    return (
        <DialogContent className="font-body w-[95vw] max-w-2xl">
            <DialogHeader>
                <DialogTitle>Edit Character: {preset.name}</DialogTitle>
                <DialogDescription>Update the details for your character.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
                <div className="space-y-2">
                    <label className="text-xs uppercase text-muted-foreground">Character Name</label>
                    <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Character Name" />
                </div>
                <div className="space-y-2">
                    <label className="text-xs uppercase text-muted-foreground">Image Seed</label>
                    <Input value={seed} onChange={(e) => setSeed(e.target.value)} placeholder="Enter image seed..." />
                </div>
                <div className="space-y-2">
                    <label className="text-xs uppercase text-muted-foreground">Character Image</label>
                    <Card>
                        <CardContent className="p-4 flex items-center justify-center min-h-[150px]">
                            {image ? (
                                <Image src={image} alt="Character" width={150} height={150} className="object-contain max-h-[150px] w-auto"/>
                            ) : (
                                <div className="text-center text-muted-foreground text-xs">
                                    <ImageIcon className="mx-auto mb-2 h-8 w-8"/>
                                    <p>No Image</p>
                                </div>
                            )}
                        </CardContent>
                        <CardFooter className="flex gap-2 p-2 border-t-3">
                            <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
                            <Button variant="outline" size="sm" className="flex-1" onClick={triggerFileSelect}>Upload Image</Button>
                            <Button variant="destructive" size="sm" className="flex-1" onClick={() => setImage(undefined)} disabled={!image}>Remove Image</Button>
                        </CardFooter>
                    </Card>
                </div>
            </div>
            <DialogFooter className="pt-4 border-t-3">
                <DialogClose asChild>
                    <Button variant="outline">Cancel</Button>
                </DialogClose>
                <DialogClose asChild>
                    <Button onClick={handleSaveChanges}>Save Changes</Button>
                </DialogClose>
            </DialogFooter>
        </DialogContent>
    );
}

function PromptDialog({ preset }: { preset: Preset }) {
    const { toast } = useToast();
    const [isImproving, setIsImproving] = useState(false);
    const [improvedPrompt, setImprovedPrompt] = useState('');
    const originalPrompt = resolvePrompt(preset.config);

    const handleImprovePrompt = async () => {
        setIsImproving(true);
        setImprovedPrompt('');
        try {
            const { refinedPrompt } = await improvePrompt({ prompt: originalPrompt });
            setImprovedPrompt(refinedPrompt);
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
        <DialogContent className="font-body w-[95vw] max-w-2xl h-[90vh] flex flex-col">
            <DialogHeader>
                <DialogTitle>Character Prompt</DialogTitle>
                <DialogDescription>View the original prompt and use AI to improve it.</DialogDescription>
            </DialogHeader>
            <div className="flex-1 space-y-4 py-4 overflow-y-auto">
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
                        <div className="relative p-3 border-3 rounded bg-muted/30">
                            {isImproving && !improvedPrompt ? (
                                <p className="text-xs text-center animate-pulse">Generating...</p>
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
      const { translatedText } = await translateText({ text: story, targetLanguage });
      setTranslatedStory(translatedText);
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
    <DialogContent className="font-body w-[95vw] max-w-2xl h-[90vh] flex flex-col">
      <DialogHeader>
        <DialogTitle>Story: {preset.name}</DialogTitle>
        <DialogDescription>Generate or view the backstory for your character.</DialogDescription>
      </DialogHeader>
      
      <div className="flex-1 overflow-y-auto space-y-4 p-1">
        <Button onClick={handleGenerateStory} disabled={isGeneratingStory} className="w-full shrink-0">
          {isGeneratingStory ? <Loader className="animate-spin mr-2" /> : <Bot className="mr-2 h-4 w-4" />}
          {isGeneratingStory ? 'Generating...' : (story ? 'Regenerate Story' : 'Generate Story')}
        </Button>
        
        {isGeneratingStory && !story && <p className="text-sm text-center animate-pulse">Writing a story...</p>}
        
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
                  <p className="text-xs text-center animate-pulse">Translating...</p>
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
          <Button onClick={handleTranslateStory} disabled={isTranslating} size="sm" variant="outline" className="flex-1 h-9">
            {isTranslating ? <Loader className="animate-spin h-4 w-4" /> : 'Translate'}
          </Button>
        </div>
      )}

      <DialogFooter className="p-4 pt-0">
        <DialogClose asChild>
          <Button variant="outline" className="w-full">Close</Button>
        </DialogClose>
      </DialogFooter>
    </DialogContent>
  );
}

function ExportDialog({ preset }: { preset: Preset }) {
  const { toast } = useToast();
  // Encode to Base64, ensuring UTF-8 characters are handled correctly.
  const exportString = btoa(encodeURIComponent(JSON.stringify(preset)));

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: "Copied to clipboard!" });
  };

  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Export: {preset.name}</DialogTitle>
        <DialogDescription>Copy this string to share or back up your character.</DialogDescription>
      </DialogHeader>
      <Textarea readOnly value={exportString} rows={6} className="font-mono !text-xs" />
      <DialogFooter>
        <Button onClick={() => handleCopy(exportString)} className="w-full">
          <Copy className="mr-2 h-4 w-4" /> Copy to Clipboard
        </Button>
      </DialogFooter>
    </DialogContent>
  );
}

function ImportDialog({ onImport }: { onImport: (preset: Preset) => void }) {
    const { toast } = useToast();
    const [importString, setImportString] = useState('');

    const handleImport = () => {
        if (!importString.trim()) {
            toast({ title: "Error", description: "Import string cannot be empty.", variant: "destructive" });
            return;
        }
        try {
            // Decode from Base64 and then decode URI Component to handle UTF-8 characters.
            const decodedString = decodeURIComponent(atob(importString));
            const preset = JSON.parse(decodedString) as Preset;
            
            if (preset.name && preset.config) {
                onImport(preset);
                toast({ title: "Import Successful!", description: `Character "${preset.name}" has been added.` });
            } else {
                throw new Error("Invalid preset format.");
            }
        } catch (error) {
            console.error("Import failed:", error);
            toast({ title: "Import Failed", description: "The provided string is not a valid character.", variant: "destructive" });
        }
    };

    return (
        <DialogContent>
            <DialogHeader>
                <DialogTitle>Import Character</DialogTitle>
                <DialogDescription>Paste the character export string below.</DialogDescription>
            </DialogHeader>
            <Textarea 
                value={importString}
                onChange={(e) => setImportString(e.target.value)}
                placeholder="Paste character string here..."
                rows={6} 
                className="font-mono !text-xs" 
            />
            <DialogFooter>
                <DialogClose asChild>
                    <Button variant="outline">Cancel</Button>
                </DialogClose>
                 <DialogClose asChild>
                    <Button onClick={handleImport}>Import Character</Button>
                 </DialogClose>
            </DialogFooter>
        </DialogContent>
    );
}

const PRESETS_STORAGE_KEY = 'character_presets';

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
    router.push(`/creator?load=${encodeURIComponent(preset.name)}`);
  };

  const handleStoryUpdate = (presetName: string, newStory: string) => {
    const updatedPresets = presets.map(p => 
      p.name === presetName ? { ...p, story: newStory } : p
    );
    setPresets(updatedPresets);
    localStorage.setItem(PRESETS_STORAGE_KEY, JSON.stringify(updatedPresets));
  };

  const handlePresetUpdate = (originalName: string, updatedPreset: Preset) => {
      const updatedPresets = presets.map(p =>
          p.name === originalName ? updatedPreset : p
      );
      setPresets(updatedPresets);
      localStorage.setItem(PRESETS_STORAGE_KEY, JSON.stringify(updatedPresets));
  };
  
  const handleImportPreset = (newPreset: Preset) => {
    // Avoid duplicates by replacing if name exists, otherwise add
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


  return (
    <div className="container mx-auto max-w-6xl p-4 font-body">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center">
            <Link href="/">
            <Button variant="ghost" size="icon" className="mr-2">
                <ArrowLeft />
            </Button>
            </Link>
            <h1 className="text-2xl uppercase">Character Gallery</h1>
        </div>
        <div className="flex items-center gap-2">
            <Dialog>
                <DialogTrigger asChild>
                    <Button variant="outline"><Import className="mr-2 h-4 w-4" /> Import</Button>
                </DialogTrigger>
                <ImportDialog onImport={handleImportPreset} />
            </Dialog>
            <Link href="/creator">
                <Button>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    New Character
                </Button>
            </Link>
        </div>
      </div>

      {presets.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {presets.map(preset => (
             <Card key={preset.name} className="flex flex-col">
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
              <CardFooter className="grid grid-cols-6 gap-1 mt-auto p-2 border-t-3">
                  <Button variant="destructive" size="icon" onClick={() => handleDeletePreset(preset.name)}>
                    <Trash2 className="h-4 w-4"/>
                  </Button>
                  <Dialog>
                      <DialogTrigger asChild>
                          <Button variant="outline" size="icon"><Pencil className="h-4 w-4"/></Button>
                      </DialogTrigger>
                      <EditDialog preset={preset} onPresetUpdate={handlePresetUpdate} />
                  </Dialog>
                  <Dialog>
                      <DialogTrigger asChild>
                          <Button variant="outline" size="icon"><Bot className="h-4 w-4"/></Button>
                      </DialogTrigger>
                      <StoryDialog preset={preset} onStoryUpdate={handleStoryUpdate} />
                  </Dialog>
                  <Dialog>
                      <DialogTrigger asChild>
                           <Button variant="outline" size="icon"><FileText className="h-4 w-4"/></Button>
                      </DialogTrigger>
                      <PromptDialog preset={preset} />
                  </Dialog>
                   <Dialog>
                      <DialogTrigger asChild>
                           <Button variant="outline" size="icon"><Share2 className="h-4 w-4"/></Button>
                      </DialogTrigger>
                      <ExportDialog preset={preset} />
                  </Dialog>
                  <Button size="icon" onClick={() => handleLoadCharacter(preset)}>
                      <Upload className="h-4 w-4" />
                  </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 border-3 border-dashed border-border">
          <h2 className="text-xl uppercase">No Characters Found</h2>
          <p className="text-muted-foreground mt-2">You haven&apos;t saved any characters yet.</p>
          <Link href="/creator">
            <Button className="mt-4">Create a Character</Button>
          </Link>
        </div>
      )}
    </div>
  );
}

    