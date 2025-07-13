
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
import { ArrowLeft, Dices, Save, Copy, Loader, Trash2, Settings } from 'lucide-react';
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
            <DialogContent className="font-body">
              <DialogHeader>
                <DialogTitle>Generated Prompt</DialogTitle>
                <DialogDescription>
                  Here is the prompt generated from your selections.
                </DialogDescription>
              </DialogHeader>
              <div className="relative">
                <Textarea readOnly value={generatedPrompt} rows={6} className="pixel-borders-inverted !text-xs" />
                <Button size="icon" variant="ghost" className="absolute top-2 right-2" onClick={() => handleCopy(generatedPrompt)}>
                  <Copy className="h-4 w-4" />
                </Button>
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
