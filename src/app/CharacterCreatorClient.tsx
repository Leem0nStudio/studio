
'use client';

import type { CharacterOptions } from '@/lib/types';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, Dices, Save, Copy, Loader, Trash2, Settings, Sparkles, Languages, ImageIcon, GalleryHorizontal } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import Link from 'next/link';
import { useCharacterCreator } from '@/hooks/useCharacterCreator';
import { useState, useEffect, useRef } from 'react';
import { generateStory } from '@/ai/flows/generate-story-flow';
import { improvePrompt } from '@/ai/flows/improve-prompt';
import { translateText } from '@/ai/flows/translate-text-flow';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from '@/components/ui/scroll-area';
import Image from 'next/image';

export default function CharacterCreatorClient({ characterOptions: baseCharacterOptions }: { characterOptions: CharacterOptions }) {
  const {
    config,
    presets,
    dataPacks,
    activeTab,
    setActiveTab,
    presetName,
    setPresetName,
    characterImage,
    handleImageUpload,
    handleOptionSelect,
    handleSavePreset,
    handleLoadPreset,
    handleDeletePreset,
    currentCharacterOptions,
    generatedPrompt,
    handleRandomize,
  } = useCharacterCreator({ baseCharacterOptions });

  const [story, setStory] = useState('');
  const [translatedStory, setTranslatedStory] = useState('');
  const [isGeneratingStory, setIsGeneratingStory] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [editablePrompt, setEditablePrompt] = useState(generatedPrompt);
  const [isImprovingPrompt, setIsImprovingPrompt] = useState(false);
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setEditablePrompt(generatedPrompt);
  }, [generatedPrompt]);
  
  useEffect(() => {
    const preset = presets.find(p => p.name === presetName);
    setStory(preset?.story || '');
    setTranslatedStory('');
  }, [presetName, presets]);

  const handleGenerateStory = async () => {
    setIsGeneratingStory(true);
    setStory('');
    setTranslatedStory('');
    try {
      const result = await generateStory({ prompt: editablePrompt });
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
      const result = await translateText({ text: story, targetLanguage: 'Spanish' });
      setTranslatedStory(result.translatedText);
    } catch (error) {
      console.error('Failed to translate story:', error);
      toast({ title: 'Error', description: 'Could not translate the story.', variant: 'destructive'});
    } finally {
      setIsTranslating(false);
    }
  };

  const handleImprovePrompt = async () => {
    setIsImprovingPrompt(true);
    try {
      const result = await improvePrompt({ prompt: editablePrompt });
      setEditablePrompt(result.refinedPrompt);
      toast({ title: 'Prompt Improved!', description: 'The AI has refined your prompt.'});
    } catch (error) {
      console.error('Failed to improve prompt:', error);
      toast({ title: 'Error', description: 'Could not improve the prompt at this time.', variant: 'destructive'});
    } finally {
      setIsImprovingPrompt(false);
    }
  };

  const handleCopy = (text: string) => {
    if(!text) return;
    navigator.clipboard.writeText(text);
    toast({ title: 'Copied to clipboard!' });
  };

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      handleImageUpload(file);
    }
    event.target.value = ''; // Reset file input
  };
  
  const handleSaveWithStory = () => {
    if (!presetName) {
        toast({ title: 'Error', description: 'Please name your character before saving.', variant: 'destructive'});
        return;
    }
    handleSavePreset(story);
  }

  return (
    <main className="bg-accent min-h-screen p-4 font-body" style={{paddingBottom: '100px'}}>
      <div className="container mx-auto max-w-4xl">
        <header className="flex items-center justify-between mb-4">
          <Button variant="ghost" size="icon"><ArrowLeft/></Button>
          <h1 className="text-lg uppercase">New Char.</h1>
          <div className="flex items-center gap-2">
            <Link href="/gallery">
                <Button variant="ghost" size="icon"><GalleryHorizontal /></Button>
            </Link>
            <Link href="/settings">
              <Button variant="ghost" size="icon"><Settings /></Button>
            </Link>
            <Button variant="ghost" size="icon" onClick={handleRandomize}><Dices /></Button>
            <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
            <Button variant="ghost" size="icon" onClick={triggerFileSelect}><ImageIcon/></Button>
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="ghost" size="icon"><Loader /></Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Load Character</DialogTitle>
                  <DialogDescription>Select a saved character to load.</DialogDescription>
                </DialogHeader>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {presets.length > 0 ? presets.map((preset) => (
                    <div key={preset.name} className="flex items-center justify-between p-2 border rounded">
                      <span className="text-sm">{preset.name}</span>
                      <div className="flex gap-2">
                        <DialogClose asChild>
                          <Button size="sm" onClick={() => handleLoadPreset(preset)}>Load</Button>
                        </DialogClose>
                        <Button size="sm" variant="destructive" onClick={() => handleDeletePreset(preset)}><Trash2 className="h-4 w-4"/></Button>
                      </div>
                    </div>
                  )) : (
                    <p className="text-sm text-muted-foreground">No characters saved yet.</p>
                  )}
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </header>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-1">
            <Card className="bg-transparent border-4 border-black h-full">
                <CardHeader className="p-2 border-b-4 border-black">
                    <CardTitle className="text-sm">Character Image</CardTitle>
                </CardHeader>
                <CardContent className="p-4 flex items-center justify-center h-full">
                    {characterImage ? (
                        <Image src={characterImage} alt="Character" width={200} height={200} className="object-contain max-h-[250px] w-auto"/>
                    ) : (
                        <div className="text-center text-muted-foreground text-xs">
                            <ImageIcon className="mx-auto mb-2 h-8 w-8"/>
                            <p>No Image</p>
                            <p>Click icon above to upload</p>
                        </div>
                    )}
                </CardContent>
            </Card>
          </div>
          <div className="md:col-span-2">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList>
                <TabsTrigger value="base">Base</TabsTrigger>
                {dataPacks.map(pack => (
                  <TabsTrigger key={pack.name} value={pack.name}>{pack.name}</TabsTrigger>
                ))}
              </TabsList>
              
              <TabsContent value={activeTab} className="pt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(currentCharacterOptions).map(([category, options]) => (
                  <Card key={`${activeTab}-${category}`} className="bg-transparent border-4 border-black">
                    <CardHeader className="p-2 border-b-4 border-black">
                      <CardTitle className="text-sm">{category.replace(/-/g, ' ')}</CardTitle>
                    </CardHeader>
                    <CardContent className="p-4">
                      <Select onValueChange={(value) => handleOptionSelect(category, value)} value={config[category] || ''}>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder={`Select ${category.replace(/-/g, ' ')}`} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value=" ">None</SelectItem>
                          {Array.isArray(options) && options.map((option, index) => (
                            <SelectItem key={`${category}-${index}`} value={option}>
                              {option}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </CardContent>
                  </Card>
                ))}
              </TabsContent>
              
            </Tabs>
          </div>
        </div>
        
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-accent border-t-4 border-black">
          <Dialog>
            <DialogTrigger asChild>
              <Button className="w-full h-14 text-base">VIEW &amp; GENERATE</Button>
            </DialogTrigger>
            <DialogContent className="font-body w-[95vw] max-w-2xl max-h-[90vh] flex flex-col">
              <DialogHeader>
                <DialogTitle>Refine Prompt &amp; Generate Story</DialogTitle>
              </DialogHeader>
              <div className="flex-1 min-h-0">
                <ScrollArea className="h-full pr-4 -mr-4">
                  <div className="flex flex-col gap-4 py-4">
                    {/* Character Name & Save */}
                    <div className="flex gap-2 items-end">
                         <div className="flex-1">
                            <label className="text-xs uppercase">Character Name</label>
                            <Input 
                                value={presetName}
                                onChange={(e) => setPresetName(e.target.value)}
                                placeholder="My Awesome Character"
                                className="!text-sm"
                            />
                        </div>
                        <Button onClick={handleSaveWithStory} disabled={!presetName}><Save className="h-4 w-4 mr-1"/>Save</Button>
                    </div>

                    {/* Image & Prompt */}
                    <div className="flex gap-4">
                        {characterImage && (
                            <div className="w-1/4">
                                <Image src={characterImage} alt="Character" width={100} height={100} className="rounded-md object-cover aspect-square"/>
                            </div>
                        )}
                        <div className="flex-1 space-y-2">
                            <Textarea 
                              value={editablePrompt} 
                              onChange={(e) => setEditablePrompt(e.target.value)}
                              rows={4} 
                              className="!text-sm" 
                            />
                            <div className="flex gap-2">
                              <Button size="sm" variant="outline" onClick={() => handleCopy(editablePrompt)} className="flex-1">
                                <Copy className="h-4 w-4 mr-1" /> Copy
                              </Button>
                              <Button size="sm" variant="outline" onClick={handleImprovePrompt} disabled={isImprovingPrompt} className="flex-1">
                                {isImprovingPrompt ? <Loader className="animate-spin h-4 w-4 mr-1" /> : <Sparkles className="h-4 w-4 mr-1" />} Improve
                              </Button>
                            </div>
                        </div>
                    </div>

                    {/* Generate Story Button */}
                    <Button onClick={handleGenerateStory} disabled={isGeneratingStory} className="w-full">
                      {isGeneratingStory ? <Loader className="animate-spin mr-2" /> : <Sparkles className="mr-2 h-4 w-4" />}
                      {isGeneratingStory ? 'Generating Story...' : 'Generate Story'}
                    </Button>
                    
                    {/* Story & Translation Results */}
                    {(isGeneratingStory || story) && (
                      <div className="space-y-4">
                         {isGeneratingStory && !story && <p className="text-sm text-center animate-pulse">Writing a story...</p>}
                        {story && (
                            <div className="relative p-4 border-4 border-black bg-white rounded-none space-y-2">
                                <p className="text-xs whitespace-pre-wrap flex-1">{story}</p>
                                <div className="flex justify-end gap-2 mt-2">
                                  <Button size="icon" variant="ghost" className="shrink-0 h-8 w-8" onClick={() => handleCopy(story)}>
                                    <Copy className="h-4 w-4" />
                                  </Button>
                                  <Button onClick={handleTranslateStory} disabled={isTranslating} size="sm" variant="outline" className="flex-1">
                                    {isTranslating ? <Loader className="animate-spin mr-2 h-4 w-4" /> : <Languages className="mr-2 h-4 w-4" />}
                                    {isTranslating ? 'Translating...' : 'Translate'}
                                  </Button>
                                </div>
                            </div>
                        )}

                        {(isTranslating || translatedStory) && (
                          <div className="relative p-4 border-4 border-black bg-white rounded-none">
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
              <DialogFooter className="!mt-auto pt-4 border-t border-border">
                <DialogClose asChild>
                  <Button variant="outline" className="w-full">Close</Button>
                </DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </main>
  );
}
