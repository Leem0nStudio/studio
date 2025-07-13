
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
import { ArrowLeft, Dices, Save, Copy, Loader, Trash2, Settings, Sparkles } from 'lucide-react';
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
import Link from 'next/link';
import { useCharacterCreator } from '@/hooks/useCharacterCreator';
import { useState } from 'react';
import { generateStory } from '@/ai/flows/generate-story-flow';

export default function CharacterCreatorClient({ characterOptions: baseCharacterOptions }: { characterOptions: CharacterOptions }) {
  const {
    config,
    presets,
    dataPacks,
    activeTab,
    setActiveTab,
    presetName,
    setPresetName,
    handleOptionSelect,
    handleSavePreset,
    handleLoadPreset,
    handleDeletePreset,
    currentCharacterOptions,
    generatedPrompt,
    handleCopy,
    handleRandomize,
  } = useCharacterCreator({ baseCharacterOptions });

  const [story, setStory] = useState('');
  const [isGeneratingStory, setIsGeneratingStory] = useState(false);

  const handleGenerateStory = async () => {
    setIsGeneratingStory(true);
    setStory('');
    try {
      const result = await generateStory({ prompt: generatedPrompt });
      setStory(result.story);
    } catch (error) {
      console.error('Failed to generate story:', error);
      setStory('Sorry, I was unable to write a story for this character.');
    } finally {
      setIsGeneratingStory(false);
    }
  };

  return (
    <main className="bg-accent min-h-screen p-4 font-body" style={{paddingBottom: '100px'}}>
      <div className="container mx-auto max-w-4xl">
        <header className="flex items-center justify-between mb-4">
          <Button variant="ghost" size="icon"><ArrowLeft/></Button>
          <h1 className="text-lg uppercase">New Char.</h1>
          <div className="flex items-center gap-2">
            <Link href="/settings">
              <Button variant="ghost" size="icon"><Settings /></Button>
            </Link>
            <Button variant="ghost" size="icon" onClick={handleRandomize}><Dices /></Button>
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="ghost" size="icon"><Save /></Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Save Preset</DialogTitle>
                  <DialogDescription>Enter a name for your character preset.</DialogDescription>
                </DialogHeader>
                <Input 
                  value={presetName}
                  onChange={(e) => setPresetName(e.target.value)}
                  placeholder="My Awesome Character"
                  className="!text-sm"
                />
                <DialogFooter>
                  <DialogClose asChild>
                    <Button variant="outline">Cancel</Button>
                  </DialogClose>
                  <DialogClose asChild>
                    <Button onClick={handleSavePreset}>Save</Button>
                  </DialogClose>
                </DialogFooter>
              </DialogContent>
            </Dialog>
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="ghost" size="icon"><Loader /></Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Load Preset</DialogTitle>
                  <DialogDescription>Select a saved preset to load.</DialogDescription>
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
                    <p className="text-sm text-muted-foreground">No presets saved yet.</p>
                  )}
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </header>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList>
            <TabsTrigger value="base">Base</TabsTrigger>
            {dataPacks.map(pack => (
              <TabsTrigger key={pack.name} value={pack.name}>{pack.name}</TabsTrigger>
            ))}
          </TabsList>
          
          <TabsContent value={activeTab} className="pt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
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
        
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-accent border-t-4 border-black">
          <Dialog>
            <DialogTrigger asChild>
              <Button className="w-full h-14 text-base">VIEW & COPY PROMPT</Button>
            </DialogTrigger>
            <DialogContent className="font-body max-w-2xl">
              <DialogHeader>
                <DialogTitle>Generated Prompt & Story</DialogTitle>
                <DialogDescription>
                  Here is the prompt and the generated story for your character.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="relative">
                  <Textarea readOnly value={generatedPrompt} rows={4} className="pixel-borders-inverted !text-xs" />
                  <Button size="icon" variant="ghost" className="absolute top-2 right-2" onClick={() => handleCopy(generatedPrompt)}>
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
                <Button onClick={handleGenerateStory} disabled={isGeneratingStory} className="w-full">
                  {isGeneratingStory ? <Loader className="animate-spin mr-2" /> : <Sparkles className="mr-2 h-4 w-4" />}
                  {isGeneratingStory ? 'Generating Story...' : 'Generate Story'}
                </Button>
                {story && (
                  <div className="relative p-4 border-4 border-black bg-white rounded-none">
                     <p className="text-xs whitespace-pre-wrap">{story}</p>
                     <Button size="icon" variant="ghost" className="absolute top-2 right-2" onClick={() => handleCopy(story)}>
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </div>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline">Close</Button>
                </DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </main>
  );
}
