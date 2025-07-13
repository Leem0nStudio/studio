
'use client';

import { useState, useMemo } from 'react';
import type { CharacterConfiguration, OptionValue } from '@/lib/types';
import { characterOptions } from '@/lib/character-options';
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

const isObject = (val: OptionValue): val is { [key: string]: OptionValue[] } => {
  return typeof val === 'object' && val !== null && !Array.isArray(val);
};

const OptionSelector = ({
  options,
  category,
  onSelect,
  currentValue,
}: {
  options: OptionValue[];
  category: string;
  onSelect: (category: string, value: string) => void;
  currentValue?: string;
}) => {
  const hasSubCategories = options.some(isObject);

  if (hasSubCategories) {
    const allSubOptions = options.flatMap(opt => isObject(opt) ? Object.entries(opt).flatMap(([subCat, subOpts]) => subOpts.map(o => ({subCat, opt: o}))) : []) ;
    
    // Find which value is selected to show it in the trigger
    const selectedOption = allSubOptions.find(subOpt => String(subOpt.opt) === currentValue);
    
    return (
      <Select onValueChange={(value) => onSelect(category, value)} value={currentValue}>
        <SelectTrigger className="w-full">
           <SelectValue placeholder={`Select ${category.split('.').pop()?.replace(/-/g, ' ')}`}>
             {selectedOption ? String(selectedOption.opt) : `Select ${category.split('.').pop()?.replace(/-/g, ' ')}`}
           </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {allSubOptions.map(({subCat, opt}, index) => (
             <SelectItem key={`${subCat}-${index}`} value={String(opt)}>
               {String(opt)}
             </SelectItem>
          ))}
        </SelectContent>
      </Select>
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option, index) => (
        <Button
          key={`${category}-${index}`}
          onClick={() => onSelect(category, String(option))}
          variant={currentValue === String(option) ? 'default' : 'outline'}
          className="flex-grow sm:flex-grow-0"
        >
          {String(option)}
        </Button>
      ))}
    </div>
  );
};


export default function CharacterCreatorPage() {
  const [config, setConfig] = useState<CharacterConfiguration>({
    "cof-basemodel": {
      "gender": "__cof-basemodel/gender-female__"
    }
  });
  const { toast } = useToast();

  const handleOptionSelect = (categoryPath: string, value: string) => {
    setConfig((prev) => {
      const newConfig = JSON.parse(JSON.stringify(prev));
      const pathParts = categoryPath.split('.');
      let currentLevel = newConfig;
      let configRef = config;

      for (let i = 0; i < pathParts.length - 1; i++) {
        const part = pathParts[i];
        if (!currentLevel[part]) {
          currentLevel[part] = {};
        }
        currentLevel = currentLevel[part] as CharacterConfiguration;
        
        const configPathPart = (configRef?.[part] as CharacterConfiguration);
        if(configPathPart) {
          configRef = configPathPart
        }
      }

      currentLevel[pathParts[pathParts.length - 1]] = value;
      return newConfig;
    });
  };

  const generatedPrompt = useMemo(() => {
    // This is a simplified prompt generation. A full implementation
    // would need to recursively resolve the __placeholders__.
    const resolveConfig = (obj: CharacterConfiguration): string[] => {
      return Object.values(obj).flatMap(value => {
        if (typeof value === 'string') {
          return value;
        }
        if (typeof value === 'object' && value !== null) {
          return resolveConfig(value);
        }
        return [];
      });
    }
    const parts = resolveConfig(config);
    return `A fantasy character, ${parts.join(', ')}.`;
  }, [config]);


  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: 'Prompt Copied!' });
  };

  const renderCategory = (categoryData: OptionValue, path: string): JSX.Element[] => {
    return Object.entries(categoryData).map(([key, value]) => {
      const currentPath = path ? `${path}.${key}` : key;
      
      const pathParts = currentPath.split('.');
      let currentConfigLevel: any = config;
      for(const part of pathParts) {
        currentConfigLevel = currentConfigLevel?.[part];
      }
      const currentValue = typeof currentConfigLevel === 'string' ? currentConfigLevel : undefined;

      if (Array.isArray(value)) {
        return (
          <Card key={currentPath} className="bg-transparent border-4 border-black mb-6">
            <CardHeader className="p-2 border-b-4 border-black">
              <CardTitle className="text-sm">{key.replace(/-/g, ' ')}</CardTitle>
            </CardHeader>
            <CardContent className="p-4">
              <OptionSelector
                category={currentPath}
                options={value}
                onSelect={handleOptionSelect}
                currentValue={currentValue}
              />
            </CardContent>
          </Card>
        );
      } else if (isObject(value)) {
         return (
          <Card key={currentPath} className="bg-transparent border-4 border-black mb-6">
            <CardHeader className="p-2 border-b-4 border-black">
              <CardTitle className="text-sm">{key.replace(/-/g, ' ')}</CardTitle>
            </CardHeader>
            <CardContent className="p-4">
              {renderCategory(value, currentPath)}
            </CardContent>
          </Card>
        )
      }
      return null as any; // Should not happen with current data structure
    }).filter(Boolean);
  }

  const baseModelOptions = characterOptions['cof-basemodel'] || {};
  const locationOptions = characterOptions['cof-location'] || {};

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
        
        <Tabs defaultValue="character" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="character">Character</TabsTrigger>
            <TabsTrigger value="location">Location</TabsTrigger>
          </TabsList>
          <TabsContent value="character" className="pt-4">
            {renderCategory(baseModelOptions, 'cof-basemodel')}
          </TabsContent>
          <TabsContent value="location" className="pt-4">
            {renderCategory(locationOptions, 'cof-location')}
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
