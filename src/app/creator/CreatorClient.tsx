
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
import { ArrowLeft, Dices, Save, Copy, Loader, Settings, Sparkles, Languages, ImageIcon, GalleryHorizontal, AlertTriangle } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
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
import { useRouter } from 'next/navigation';

function UnsavedChangesDialog({ onConfirm, onCancel, open, onOpenChange }: { onConfirm: () => void, onCancel: () => void, open: boolean, onOpenChange: (open: boolean) => void }) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2"><AlertTriangle/> You have unsaved changes</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to leave? Any changes you've made will be lost.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={onCancel}>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm}>Leave</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export default function CreatorClient({ characterOptions: baseCharacterOptions }: { characterOptions: CharacterOptions }) {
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
    currentCharacterOptions,
    generatedPrompt,
    handleRandomize,
    seed,
    setSeed,
    isDirty,
    resetDirtyState,
  } = useCharacterCreator({ baseCharacterOptions });

  const [editablePrompt, setEditablePrompt] = useState(generatedPrompt);
  const [isImprovingPrompt, setIsImprovingPrompt] = useState(false);
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const [showUnsavedDialog, setShowUnsavedDialog] = useState(false);
  const [navigationPath, setNavigationPath] = useState('');

  const handleNavigation = (path: string) => {
    if (isDirty) {
      setNavigationPath(path);
      setShowUnsavedDialog(true);
    } else {
      router.push(path);
    }
  };

  const confirmNavigation = () => {
    resetDirtyState();
    // A bit of a hack to prevent the dirty state from re-triggering on the new page
    setTimeout(() => router.push(navigationPath), 50);
  };

  const cancelNavigation = () => {
    setShowUnsavedDialog(false);
    setNavigationPath('');
  };


  useEffect(() => {
    setEditablePrompt(generatedPrompt);
  }, [generatedPrompt]);
  
  const handleEditablePromptChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setEditablePrompt(e.target.value);
    // Note: We don't mark as dirty here, as prompt is derived state.
    // Saving will use the current editablePrompt.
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

  return (
    <main className="bg-background text-foreground min-h-screen p-4 font-body">
      <UnsavedChangesDialog open={showUnsavedDialog} onOpenChange={setShowUnsavedDialog} onConfirm={confirmNavigation} onCancel={cancelNavigation} />
      <div className="container mx-auto max-w-4xl">
        <header className="flex items-center justify-between mb-4">
          <Button variant="ghost" size="icon" onClick={() => handleNavigation('/')}><ArrowLeft/></Button>
          <h1 className="text-lg uppercase">New Char.</h1>
          <div className="flex items-center gap-2">
             <Button variant="ghost" size="icon" onClick={() => handleNavigation('/gallery')}><GalleryHorizontal /></Button>
             <Button variant="ghost" size="icon" onClick={() => handleNavigation('/settings')}><Settings /></Button>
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
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-1">
            <Card className="h-full">
                <CardHeader className="p-2 border-b-3">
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
              
              <TabsContent value={activeTab} className="pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {Object.entries(currentCharacterOptions).map(([category, options]) => (
                  <div key={`${activeTab}-${category}`}>
                     <label className="text-xs uppercase text-muted-foreground mb-2 block">{category.replace(/-/g, ' ')}</label>
                      <Select onValueChange={(value) => handleOptionSelect(category, value)} value={config[category] || ''}>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder={`Select...`} />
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
                  </div>
                ))}
              </TabsContent>
              
            </Tabs>
          </div>
        </div>
        
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-background/80 backdrop-blur-sm border-t-3 border-border">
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
