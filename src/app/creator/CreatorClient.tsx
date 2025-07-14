'use client';

import type { CharacterOptions, GenderCharacterOptions } from '@/lib/types';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, Dices, Save, Copy, Loader, Settings, Sparkles, Languages, ImageIcon, GalleryHorizontal, Lock, Unlock, Share2, Import } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
  DialogDescription,
} from "@/components/ui/dialog";
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { useCharacterCreator } from '@/hooks/useCharacterCreator';
import { useState, useEffect, useRef } from 'react';
import { improvePrompt } from '@/ai/flows/improve-prompt';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from '@/components/ui/scroll-area';
import Image from 'next/image';
import Link from 'next/link';
import { getCategoryIcon } from '@/lib/get-category-icon';

export default function CreatorClient({ characterOptions: baseCharacterOptions }: { characterOptions: GenderCharacterOptions }) {
  const {
    config,
    presets,
    dataPacks,
    presetName,
    setPresetName,
    characterImage,
    handleImageUpload,
    handleOptionSelect,
    handleSavePreset,
    handleLoadPreset,
    generatedPrompt,
    handleRandomize,
    seed,
    setSeed,
    selectedGender,
    allCategories,
    getOptionsForCategory,
    lockedCategories,
    toggleLockCategory,
  } = useCharacterCreator({ baseCharacterOptions });

  const [activeCategory, setActiveCategory] = useState('Gender');
  const [editablePrompt, setEditablePrompt] = useState(generatedPrompt);
  const [isImprovingPrompt, setIsImprovingPrompt] = useState(false);
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setEditablePrompt(generatedPrompt);
  }, [generatedPrompt]);
  
  const handleEditablePromptChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setEditablePrompt(e.target.value);
  }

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
  
  const handleSave = () => {
    if (!presetName) {
        toast({ title: 'Error', description: 'Please name your character before saving.', variant: 'destructive'});
        return;
    }
    handleSavePreset();
  }
  
  const { packName: activePackName, options: activeOptions } = getOptionsForCategory(activeCategory);

  return (
    <main className="bg-background text-foreground min-h-screen font-body">
      <div className="container mx-auto max-w-7xl h-screen flex flex-col">
        <header className="flex items-center justify-between py-2 border-b-3 shrink-0">
          <div className="flex items-center gap-2">
            <Link href="/gallery" passHref>
              <Button variant="ghost" size="icon"><ArrowLeft/></Button>
            </Link>
            <h1 className="text-lg uppercase hidden sm:block">New Character</h1>
          </div>
          
          <div className="flex items-center gap-2">
            <Link href="/gallery" passHref>
              <Button variant="ghost" size="icon"><GalleryHorizontal /></Button>
            </Link>
            <Link href="/settings" passHref>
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
                 <ScrollArea className="max-h-60 pr-4 -mr-4">
                  <div className="space-y-2">
                    {presets.length > 0 ? presets.map((preset) => (
                      <div key={preset.name} className="flex items-center justify-between p-2 border-3 rounded bg-card">
                        <span className="text-sm truncate pr-2">{preset.name}</span>
                        <div className="flex gap-2">
                            <DialogClose asChild>
                            <Button size="sm" onClick={() => handleLoadPreset(preset)}>Load</Button>
                            </DialogClose>
                        </div>
                      </div>
                    )) : (
                      <p className="text-sm text-muted-foreground text-center py-4">No characters saved yet.</p>
                    )}
                  </div>
                </ScrollArea>
              </DialogContent>
            </Dialog>
          </div>
        </header>
        
        <div className="grid grid-cols-[auto_1fr_auto] gap-4 flex-1 overflow-hidden py-4">
          {/* Category List */}
          <Card className="flex flex-col">
            <CardHeader className="p-2 border-b-3">
              <CardTitle className="text-sm">Categories</CardTitle>
            </CardHeader>
            <ScrollArea>
              <CardContent className="p-2 space-y-1">
                {allCategories.map((category) => {
                  const Icon = getCategoryIcon(category);
                  const isLocked = lockedCategories.includes(category);
                  return (
                    <div key={category} className="relative group">
                      <Button 
                        variant={activeCategory === category ? 'secondary' : 'ghost'} 
                        className="w-full justify-start gap-2"
                        onClick={() => setActiveCategory(category)}
                      >
                        <Icon className="h-4 w-4" /> 
                        <span className="truncate">{category.replace(/-/g, ' ')}</span>
                      </Button>
                       <Button 
                          size="icon" 
                          variant="ghost" 
                          className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 opacity-50 group-hover:opacity-100"
                          onClick={() => toggleLockCategory(category)}
                          aria-label={isLocked ? 'Unlock Category' : 'Lock Category'}
                        >
                          {isLocked ? <Lock className="h-4 w-4" /> : <Unlock className="h-4 w-4"/>}
                        </Button>
                    </div>
                  )
                })}
              </CardContent>
            </ScrollArea>
          </Card>

          {/* Character Image */}
          <Card className="flex items-center justify-center">
            <CardContent className="p-4 flex items-center justify-center h-full w-full">
              {characterImage ? (
                  <Image src={characterImage} alt="Character" width={500} height={500} className="object-contain max-h-full max-w-full w-auto h-auto"/>
              ) : (
                  <div className="text-center text-muted-foreground text-xs">
                      <ImageIcon className="mx-auto mb-2 h-10 w-10"/>
                      <p>No Image</p>
                      <p>Click the icon in the header to upload an image</p>
                  </div>
              )}
            </CardContent>
          </Card>

          {/* Options Panel */}
          <Card className="w-[320px] flex flex-col">
             {activeCategory === 'Gender' ? (
                <>
                <CardHeader className="p-2 border-b-3">
                  <CardTitle className="text-sm">Gender</CardTitle>
                </CardHeader>
                <CardContent className="p-2">
                    <Select onValueChange={(value) => handleOptionSelect('Gender', value)} value={selectedGender || ''}>
                        <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select Gender..."/>
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="Female">Female</SelectItem>
                            <SelectItem value="Male">Male</SelectItem>
                            <SelectItem value="Non-binary">Non-binary</SelectItem>
                        </SelectContent>
                    </Select>
                </CardContent>
                </>
             ) : (
                <Tabs value={activePackName} className="flex flex-col h-full">
                    <CardHeader className="p-0 border-b-3">
                        <TabsList className="w-full justify-start p-1 h-auto">
                            <TabsTrigger value="base">Base</TabsTrigger>
                            {dataPacks.map(pack => (
                            <TabsTrigger key={pack.name} value={pack.name}>{pack.name}</TabsTrigger>
                            ))}
                        </TabsList>
                    </CardHeader>
                    <ScrollArea className="flex-1">
                        <TabsContent value={activePackName} className="p-2 mt-0">
                            <div className="grid grid-cols-2 gap-2">
                                <Card 
                                    className={`cursor-pointer hover:border-primary ${(!config[activeCategory] || config[activeCategory] === ' ') ? 'border-primary' : ''}`}
                                    onClick={() => handleOptionSelect(activeCategory, ' ')}
                                >
                                    <CardContent className="p-2 text-center text-xs">None</CardContent>
                                </Card>
                                {Array.isArray(activeOptions) && activeOptions.map((option, index) => (
                                    <Card 
                                        key={`${activeCategory}-${index}`} 
                                        className={`cursor-pointer hover:border-primary ${config[activeCategory] === option ? 'border-primary' : ''}`}
                                        onClick={() => handleOptionSelect(activeCategory, option)}
                                    >
                                        <CardContent className="p-2 text-center text-xs">{option}</CardContent>
                                    </Card>
                                ))}
                            </div>
                        </TabsContent>
                    </ScrollArea>
                </Tabs>
             )}
          </Card>
        </div>
        
        <div className="shrink-0 py-2 border-t-3 border-border">
            <Dialog>
                <DialogTrigger asChild>
                    <Button className="w-full h-14 text-base" size="lg">VIEW &amp; SAVE</Button>
                </DialogTrigger>
                <DialogContent className="font-body w-[95vw] max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Save Character</DialogTitle>
                    </DialogHeader>
                    <div className="flex flex-col gap-4 py-4">
                        <div className="flex gap-2 items-end">
                            <div className="flex-1">
                                <label className="text-xs uppercase text-muted-foreground">Character Name</label>
                                <Input 
                                    value={presetName}
                                    onChange={(e) => setPresetName(e.target.value)}
                                    placeholder="My Awesome Character"
                                    className="!text-sm"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs uppercase text-muted-foreground">Image Seed (Optional)</label>
                            <Input
                                value={seed}
                                onChange={(e) => setSeed(e.target.value)}
                                placeholder="Enter image seed..."
                                className="!text-sm"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs uppercase text-muted-foreground">Prompt Preview</label>
                            <Textarea 
                              value={editablePrompt} 
                              onChange={handleEditablePromptChange}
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
                     <DialogFooter className="!mt-auto pt-4 border-t border-border">
                        <DialogClose asChild>
                            <Button variant="outline">Cancel</Button>
                        </DialogClose>
                        <DialogClose asChild>
                            <Button onClick={handleSave} disabled={!presetName}><Save className="h-4 w-4 mr-1"/>Save Character</Button>
                        </DialogClose>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
      </div>
    </main>
  );
}
