
'use client';

import { useState, useCallback, useMemo } from 'react';
import { CharacterConfiguration, Category, Option } from '@/lib/types';
import { characterData } from '@/lib/gear-data';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Dices, Save } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog"
import { Textarea } from '@/components/ui/textarea';
import { Copy } from 'lucide-react';

export default function CharacterCreatorPage() {
  const [config, setConfig] = useState<CharacterConfiguration>({
    gender: 'female',
    'character-class': 'Priest',
    skin: 'tan skin'
  });
  const { toast } = useToast();

  const handleOptionSelect = (category: Category, value: string) => {
    setConfig((prev) => ({
      ...prev,
      [category]: value,
    }));
  };

  const handleRandomize = useCallback(() => {
    const randomConfig: CharacterConfiguration = {};
    Object.keys(characterData).forEach((cat) => {
      const category = cat as Category;
      const options = characterData[category].options;
      if (options.length > 0) {
        const randomIndex = Math.floor(Math.random() * options.length);
        randomConfig[category] = options[randomIndex].value;
      }
    });
    setConfig(randomConfig);
    toast({
      title: 'Character Randomized!',
    });
  }, [toast]);
  
  const generatedPrompt = useMemo(() => {
    const parts = Object.entries(config)
      .map(([key, value]) => {
        const categoryKey = key as Category;
        const categoryInfo = characterData[categoryKey];
        if (categoryInfo.type === 'select') {
          return value;
        }
        return value;
      })
      .filter(Boolean);
      
    return `A fantasy character, ${parts.join(', ')}.`;
  }, [config]);


  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: 'Prompt Copied!' });
  };


  const renderCategory = (category: Category) => {
    const { title, type, options } = characterData[category];

    return (
      <Card key={category} className="bg-transparent border-4 border-black mb-6">
        <CardHeader className="p-2 border-b-4 border-black">
          <CardTitle className="text-sm">{title}</CardTitle>
        </CardHeader>
        <CardContent className="p-4">
          {type === 'select' ? (
             <Select
              value={config[category]}
              onValueChange={(value) => handleOptionSelect(category, value)}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder={`Select ${title}`} />
              </SelectTrigger>
              <SelectContent>
                {options.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : (
            <div className="flex flex-wrap gap-2">
              {options.map((option) => (
                <Button
                  key={option.value}
                  onClick={() => handleOptionSelect(category, option.value)}
                  className={cn(
                    'flex-grow sm:flex-grow-0',
                    config[category] === option.value && 'bg-primary text-primary-foreground hover:bg-primary/90'
                  )}
                >
                  {option.label}
                </Button>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  return (
    <main className="bg-accent min-h-screen p-4 font-body">
      <div className="container mx-auto max-w-2xl">
        <header className="flex items-center justify-between mb-4">
          <Button variant="ghost" size="icon"><ArrowLeft/></Button>
          <h1 className="text-2xl uppercase">New Ch...</h1>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={handleRandomize}><Dices /></Button>
            <Button variant="ghost" size="icon"><Save /></Button>
          </div>
        </header>
        
        <Tabs defaultValue="identity" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="identity">Identity</TabsTrigger>
            <TabsTrigger value="appearance">Appearance</TabsTrigger>
            <TabsTrigger value="outfit">Outfit</TabsTrigger>
          </TabsList>
          <TabsContent value="identity" className="pt-4">
            {renderCategory('gender')}
            {renderCategory('character-class')}
          </TabsContent>
          <TabsContent value="appearance" className="pt-4">
             {renderCategory('skin')}
          </TabsContent>
          <TabsContent value="outfit" className="pt-4">
            <p className='text-center p-8'>Outfit options coming soon!</p>
          </TabsContent>
        </Tabs>

        <div className="fixed bottom-0 left-0 right-0 p-4 bg-accent border-t-4 border-black">
          <Dialog>
            <DialogTrigger asChild>
              <Button className="w-full h-14 text-lg">VIEW & COPY PROMPT</Button>
            </DialogTrigger>
            <DialogContent className="font-body">
              <DialogHeader>
                <DialogTitle>Generated Prompt</DialogTitle>
                <DialogDescription>
                  Here is the prompt generated from your selections.
                </DialogDescription>
              </DialogHeader>
              <div className="relative">
                <Textarea readOnly value={generatedPrompt} rows={6} className="pixel-borders-inverted !text-sm" />
                <Button size="icon" variant="ghost" className="absolute top-2 right-2" onClick={() => handleCopy(generatedPrompt)}>
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
              <DialogFooter>
                <DialogClose asChild>
                  <Button>Close</Button>
                </DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </main>
  );
}
