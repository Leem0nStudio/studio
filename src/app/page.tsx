
'use client';

import { useState, useMemo } from 'react';
import type { CharacterConfiguration } from '@/lib/types';
import { characterOptions } from '@/lib/character-options';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Dices, Save, Copy } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogClose,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Textarea } from '@/components/ui/textarea';
import { resolvePrompt } from '@/lib/prompt-resolver';

export default function CharacterCreatorPage() {
  const [config, setConfig] = useState<CharacterConfiguration>({});
  const { toast } = useToast();

  const handleOptionSelect = (category: string, value: string) => {
    setConfig((prev) => ({
      ...prev,
      [category]: value,
    }));
  };

  const generatedPrompt = useMemo(() => {
    return resolvePrompt(config);
  }, [config]);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: 'Prompt Copied!' });
  };

  return (
    <main className="bg-accent min-h-screen p-4 font-body" style={{paddingBottom: '100px'}}>
      <div className="container mx-auto max-w-4xl">
        <header className="flex items-center justify-between mb-4">
          <Button variant="ghost" size="icon"><ArrowLeft/></Button>
          <h1 className="text-lg uppercase">New Char.</h1>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" ><Dices /></Button>
            <Button variant="ghost" size="icon"><Save /></Button>
          </div>
        </header>
        
        <div className="pt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Object.entries(characterOptions).map(([category, options]) => (
            <Card key={category} className="bg-transparent border-4 border-black">
              <CardHeader className="p-2 border-b-4 border-black">
                <CardTitle className="text-sm">{category.replace(/-/g, ' ')}</CardTitle>
              </CardHeader>
              <CardContent className="p-4">
                <Select onValueChange={(value) => handleOptionSelect(category, value)} value={config[category]}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder={`Select ${category.replace(/-/g, ' ')}`} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value=" ">None</SelectItem>
                    {options.map((option, index) => (
                      <SelectItem key={`${category}-${index}`} value={option}>
                        {option}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </CardContent>
            </Card>
          ))}
        </div>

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
