
'use client';

import { useState, useEffect, useRef, Suspense } from 'react';
import type { Preset } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, ImageIcon, Bot, FileText, Wand2, Copy, Loader, Languages, Save, Trash2, Upload, GripVertical, Plus } from 'lucide-react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import Image from 'next/image';
import { generateStory } from '@/ai/flows/generate-story-flow';
import { translateText } from '@/ai/flows/translate-text-flow';
import { improvePrompt } from '@/ai/flows/improve-prompt';
import { resolvePrompt } from '@/lib/prompt-resolver';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from '@/components/ui/skeleton';

const PRESETS_STORAGE_KEY = 'character_presets';

function EditClient() {
    const { toast } = useToast();
    const searchParams = useSearchParams();
    const router = useRouter();

    const [presets, setPresets] = useState<Preset[]>([]);
    const [character, setCharacter] = useState<Preset | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const fileInputRef = useRef<HTMLInputElement>(null);
    
    // States for editing
    const [name, setName] = useState('');
    const [seed, setSeed] = useState('');
    const [images, setImages] = useState<string[]>([]);
    const [story, setStory] = useState('');
    
    // State for AI operations
    const [isGeneratingStory, setIsGeneratingStory] = useState(false);
    const [isTranslating, setIsTranslating] = useState(false);
    const [translatedStory, setTranslatedStory] = useState('');
    const [targetLanguage, setTargetLanguage] = useState('Spanish');
    const [isImproving, setIsImproving] = useState(false);
    const [improvedPrompt, setImprovedPrompt] = useState('');
    
    const originalPrompt = character ? resolvePrompt(character.config) : '';
    
    // Load presets and find the character to edit on mount
    useEffect(() => {
        try {
            const storedPresets = localStorage.getItem(PRESETS_STORAGE_KEY);
            const loadedPresets = storedPresets ? JSON.parse(storedPresets) : [];
            setPresets(loadedPresets);

            const characterName = searchParams.get('character');
            if (characterName) {
                const foundCharacter = loadedPresets.find((p: Preset) => p.name === decodeURIComponent(characterName));
                if (foundCharacter) {
                    setCharacter(foundCharacter);
                    setName(foundCharacter.name);
                    setSeed(foundCharacter.seed || '');
                    // Backward compatibility: if 'image' exists but 'images' doesn't, migrate it.
                    const charImages = foundCharacter.images || (foundCharacter as any).image ? [(foundCharacter as any).image] : [];
                    setImages(charImages);
                    setStory(foundCharacter.story || '');
                }
            }
        } catch (error) {
            console.error("Failed to load presets from localStorage", error);
            toast({ title: 'Error', description: 'Could not load character data.', variant: 'destructive' });
        } finally {
            setIsLoading(false);
        }
    }, [searchParams, toast]);

    // HANDLERS
    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const newImage = e.target?.result as string;
                setImages(prev => [...prev, newImage]);
                toast({ title: 'Image Added!' });
            };
            reader.onerror = () => {
                toast({ title: 'Error!', description: 'Failed to read the file.', variant: 'destructive' });
            }
            reader.readAsDataURL(file);
        }
        if (event.target) {
            event.target.value = '';
        }
    };

    const triggerFileSelect = () => fileInputRef.current?.click();

    const handleRemoveImage = (index: number) => {
        setImages(prev => prev.filter((_, i) => i !== index));
    };

    const handleSaveChanges = () => {
        if (!character || !name.trim()) {
            toast({ title: 'Error', description: 'Character name cannot be empty.', variant: 'destructive' });
            return;
        }

        const updatedPreset: Preset = { ...character, name: name.trim(), seed, images, story };
        
        const updatedPresets = presets.map(p => 
            p.name === character.name || p.name === updatedPreset.name ? updatedPreset : p
        );
        
        localStorage.setItem(PRESETS_STORAGE_KEY, JSON.stringify(updatedPresets));
        toast({ title: 'Character Updated!', description: `"${name}" has been saved.` });
        router.push('/gallery');
    };
    
    const handleCopy = (text: string) => {
        if(!text) return;
        navigator.clipboard.writeText(text);
        toast({ title: 'Copied to clipboard!' });
    };

    // AI HANDLERS
    const handleGenerateStory = async () => {
        if (!character) return;
        setIsGeneratingStory(true);
        setStory('');
        setTranslatedStory('');
        try {
            const result = await generateStory({ prompt: originalPrompt, characterName: character.name });
            setStory(result.story);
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

    const languageOptions = [
      { value: 'Spanish', label: 'Spanish' },
      { value: 'French', label: 'French' },
      { value: 'Japanese', label: 'Japanese' },
      { value: 'German', label: 'German' },
    ];

    if (isLoading) {
        return (
            <div className="container mx-auto max-w-2xl p-4 space-y-4">
                <Skeleton className="h-8 w-48" />
                <Skeleton className="h-10 w-full" />
                <div className="space-y-4 mt-4">
                    <Skeleton className="h-6 w-32" />
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-6 w-32" />
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-6 w-32" />
                    <Skeleton className="h-40 w-full" />
                </div>
            </div>
        );
    }

    if (!character) {
        return (
            <div className="container mx-auto max-w-2xl p-4 text-center">
                <h1 className="text-xl uppercase mb-4">Character Not Found</h1>
                <p className="text-muted-foreground mb-4">The character you are looking for does not exist.</p>
                <Link href="/gallery">
                    <Button>Back to Gallery</Button>
                </Link>
            </div>
        );
    }

    return (
        <main className="bg-background text-foreground min-h-screen font-body">
            <div className="container mx-auto max-w-2xl p-4">
                <header className="flex items-center justify-start py-2 shrink-0 mb-4">
                    <Link href="/gallery" passHref>
                      <Button variant="ghost" size="icon" className="mr-2"><ArrowLeft/></Button>
                    </Link>
                    <div>
                        <h1 className="text-lg uppercase">Edit Character: {character.name}</h1>
                        <p className="text-xs text-muted-foreground">Update the details for your character.</p>
                    </div>
                </header>

                <Tabs defaultValue="edit" className="w-full">
                    <TabsList className="grid w-full grid-cols-3">
                        <TabsTrigger value="edit">Details</TabsTrigger>
                        <TabsTrigger value="story">Story</TabsTrigger>
                        <TabsTrigger value="prompt">Prompt</TabsTrigger>
                    </TabsList>
                    
                    {/* EDIT TAB */}
                    <TabsContent value="edit" className="mt-6">
                        <div className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-xs uppercase text-muted-foreground">Character Name</label>
                                <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Character Name" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs uppercase text-muted-foreground">Image Seed</label>
                                <Input value={seed} onChange={(e) => setSeed(e.target.value)} placeholder="Enter image seed..." />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs uppercase text-muted-foreground">Character Images</label>
                                <div className="space-y-2">
                                    {images.map((img, index) => (
                                        <Card key={index} className="flex items-center p-2 gap-2">
                                            <Image src={img} alt={`Character image ${index + 1}`} width={64} height={64} className="h-16 w-16 object-cover rounded-sm bg-muted"/>
                                            <div className="flex-grow text-xs truncate text-muted-foreground">Preview {index + 1}</div>
                                            <Button variant="destructive" size="icon" className="h-8 w-8" onClick={() => handleRemoveImage(index)}>
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </Card>
                                    ))}
                                </div>
                                {images.length === 0 && (
                                     <div className="text-center text-muted-foreground text-xs p-8 border-2 border-dashed rounded-md">
                                        <ImageIcon className="mx-auto mb-2 h-8 w-8"/>
                                        <p>No Images Added</p>
                                    </div>
                                )}
                                <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
                                <Button variant="outline" size="sm" className="w-full" onClick={triggerFileSelect}>
                                    <Plus className="mr-2 h-4 w-4"/> Add Image
                                </Button>
                            </div>
                             <div className="flex flex-col gap-2 pt-4">
                                <Button onClick={handleSaveChanges}>
                                    <Save className="mr-2 h-4 w-4"/> Save Changes
                                </Button>
                                <Button variant="outline" onClick={() => router.push('/gallery')}>Cancel</Button>
                            </div>
                        </div>
                    </TabsContent>

                    {/* STORY TAB */}
                    <TabsContent value="story" className="mt-6">
                        <div className="space-y-4">
                            <Button onClick={handleGenerateStory} disabled={isGeneratingStory} className="w-full shrink-0">
                                {isGeneratingStory ? <Loader className="animate-spin mr-2" /> : <Bot className="mr-2 h-4 w-4" />}
                                {isGeneratingStory ? 'Generating...' : (story ? 'Regenerate Story' : 'Generate Story')}
                            </Button>
                            
                            {isGeneratingStory && !story && <p className="text-sm text-center animate-pulse py-4">Writing a story...</p>}
                            
                            {story && (
                                <div className="relative p-4 border rounded bg-muted/30 space-y-2">
                                    <p className="text-xs whitespace-pre-wrap">{story}</p>
                                    <Button size="icon" variant="ghost" className="absolute top-2 right-2 h-8 w-8" onClick={() => handleCopy(story)}>
                                        <Copy className="h-4 w-4" />
                                    </Button>
                                </div>
                            )}

                            {story && (
                              <div className="flex gap-2 items-center p-4 border rounded">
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
                            
                            {(isTranslating || translatedStory) && (
                              <div className="relative p-4 border rounded bg-muted/30">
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

                             <div className="flex flex-col gap-2 pt-4">
                                <Button onClick={handleSaveChanges}>
                                    <Save className="mr-2 h-4 w-4"/> Save Changes
                                </Button>
                                <Button variant="outline" onClick={() => router.push('/gallery')}>Cancel</Button>
                            </div>
                        </div>
                    </TabsContent>

                    {/* PROMPT TAB */}
                    <TabsContent value="prompt" className="mt-6">
                        <div className="space-y-4">
                            <div>
                                <h3 className="text-sm uppercase mb-2 text-muted-foreground">Original Prompt</h3>
                                <div className="relative p-3 border rounded bg-muted/30">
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
                                    <div className="relative p-3 border rounded bg-muted/30">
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
                    </TabsContent>
                </Tabs>
            </div>
        </main>
    );
}

// Wrap the client component in Suspense to handle dynamic rendering of search params
export default function EditPage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <EditClient />
        </Suspense>
    );
}
