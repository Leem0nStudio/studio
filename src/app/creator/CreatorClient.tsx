
'use client';

import type { GenderCharacterOptions } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { ArrowLeft, ArrowRight, Dices, Save, Copy, Loader, Sparkles, Upload, ImageIcon, ShieldCheck, ShieldAlert } from 'lucide-react';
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
import { useCharacterCreator } from '@/hooks/useCharacterCreator';
import { useState, useEffect, useRef } from 'react';
import { improvePrompt } from '@/ai/flows/improve-prompt';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from '@/components/ui/scroll-area';
import Image from 'next/image';
import Link from 'next/link';
import { Progress } from '@/components/ui/progress';

const wizardSteps = [
  { 
    title: 'Apariencia', 
    categories: ['Gender', 'skin color', 'Hair Style', 'Hair Color', 'Body shape'] 
  },
  { 
    title: 'Atuendo', 
    categories: ['Head', 'Face', 'Neck', 'Shoulders', 'Upper Torso', 'Breast Shape', 'Breast Size', 'Arms', 'Hands', 'Waist', 'Lower Torso', 'Legs', 'Feet'] 
  },
  { 
    title: 'Extras', 
    categories: ['Armor', 'Enhancer'] 
  },
  { 
    title: 'Guardar Personaje', 
    categories: [] 
  },
];

const CategorySelection = ({ 
  category, 
  config, 
  getOptionsForCategory, 
  onSelect,
  isMultiSelect 
}: {
  category: string;
  config: any;
  getOptionsForCategory: (category: string) => { options: any; packSources: any; };
  onSelect: (category: string, value: string) => void;
  isMultiSelect: boolean;
}) => {
  const { options: categoryOptions } = getOptionsForCategory(category);
  const currentSelection = config[category] || (isMultiSelect ? [] : ' ');

  const isSelected = (option: string) => {
    if (isMultiSelect) {
      return Array.isArray(currentSelection) && currentSelection.includes(option);
    }
    return currentSelection === option;
  };

  return (
    <ScrollArea className="h-64">
      <CardContent className="p-2">
        {!isMultiSelect && (
            <div className="grid grid-cols-2 gap-2">
            <Card 
                className={`cursor-pointer hover:bg-muted ${isSelected(' ') ? 'bg-primary text-primary-foreground' : ''}`}
                onClick={() => onSelect(category, ' ')}
            >
                <CardContent className="p-2 text-center text-xs">None</CardContent>
            </Card>
            </div>
        )}
        {Object.entries(categoryOptions).map(([packName, options]) => (
          <div key={packName} className="mt-2">
            <h4 className="text-xs uppercase text-muted-foreground mb-2 px-1">{packName}</h4>
            <div className="grid grid-cols-2 gap-2">
              {Array.isArray(options) && options.map((option: string) => (
                <Card 
                  key={`${category}-${packName}-${option}`} 
                  className={`cursor-pointer hover:bg-muted ${isSelected(option) ? 'bg-primary text-primary-foreground' : ''}`}
                  onClick={() => onSelect(category, option)}
                >
                  <CardContent className="p-2 text-center text-xs">{option}</CardContent>
                </Card>
              ))}
            </div>
          </div>
        ))}
      </CardContent>
    </ScrollArea>
  );
};


export default function CreatorClient({ sfwOptions, nsfwOptions }: { sfwOptions: GenderCharacterOptions, nsfwOptions: GenderCharacterOptions }) {
  const {
    config,
    presets,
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
    getOptionsForCategory,
    isCategoryMultiSelect,
    contentMode,
    setContentMode,
  } = useCharacterCreator({ sfwOptions, nsfwOptions });

  const [step, setStep] = useState(0);
  const [editablePrompt, setEditablePrompt] = useState(generatedPrompt);
  const [isImprovingPrompt, setIsImprovingPrompt] = useState(false);
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeAccordionItem, setActiveAccordionItem] = useState<string | undefined>(undefined);
  const accordionRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const currentStepInfo = wizardSteps[step];
  
  useEffect(() => {
    // Open the first category of the current step by default
    if (currentStepInfo && currentStepInfo.categories.length > 0) {
      setActiveAccordionItem(currentStepInfo.categories[0]);
    } else {
      setActiveAccordionItem(undefined);
    }
  }, [step, currentStepInfo]);

  useEffect(() => {
    if (activeAccordionItem) {
        setTimeout(() => {
            const ref = accordionRefs.current[activeAccordionItem];
            ref?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 100); // Small delay to allow accordion animation to start
    }
  }, [activeAccordionItem]);


  useEffect(() => {
    setEditablePrompt(generatedPrompt);
  }, [generatedPrompt]);
  
  const handleEditablePromptChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setEditablePrompt(e.target.value);
  }

  const handleSelectionAndAdvance = (category: string, value: string) => {
    handleOptionSelect(category, value);

    // If it's a single select category, advance to the next one
    if (!isCategoryMultiSelect(category)) {
      const currentCategories = wizardSteps[step].categories;
      const currentIndex = currentCategories.indexOf(category);
      if (currentIndex < currentCategories.length - 1) {
        setActiveAccordionItem(currentCategories[currentIndex + 1]);
      } else {
        setActiveAccordionItem(undefined);
      }
    }
  };


  const handleImprovePrompt = async () => {
    setIsImprovingPrompt(true);
    try {
      const result = await improvePrompt({ prompt: editablePrompt });
      setEditablePrompt(result.refinedPrompt);
      toast({ title: 'Prompt mejorado!', description: 'La IA ha refinado tu prompt.'});
    } catch (error) {
      console.error('Failed to improve prompt:', error);
      toast({ title: 'Error', description: 'No se pudo mejorar el prompt en este momento.', variant: 'destructive'});
    } finally {
      setIsImprovingPrompt(false);
    }
  };
  
  const handleSave = () => {
    if (!presetName) {
        toast({ title: 'Error', description: 'Por favor, nombra a tu personaje antes de guardarlo.', variant: 'destructive'});
        return;
    }
    handleSavePreset();
  }

  const handleCopy = (text: string) => {
    if(!text) return;
    navigator.clipboard.writeText(text);
    toast({ title: 'Copiado al portapapeles!' });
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

  const toggleContentMode = () => {
    const newMode = contentMode === 'sfw' ? 'nsfw' : 'sfw';
    setContentMode(newMode);
    toast({
        title: `Modo cambiado a ${newMode.toUpperCase()}`,
        description: `Las opciones de personaje se han actualizado.`,
    });
  };
  
  const progressValue = ((step + 1) / wizardSteps.length) * 100;

  const renderStepContent = () => {
    if (step === 3) { // Save Character step
      return (
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-xs uppercase text-muted-foreground">Nombre del Personaje</label>
            <Input 
                value={presetName}
                onChange={(e) => setPresetName(e.target.value)}
                placeholder="Mi Personaje Increíble"
                className="!text-sm"
            />
          </div>
          <div className="space-y-2">
              <label className="text-xs uppercase text-muted-foreground">Seed de Imagen (Opcional)</label>
              <Input
                  value={seed}
                  onChange={(e) => setSeed(e.target.value)}
                  placeholder="Introduce el seed de la imagen..."
                  className="!text-sm"
              />
          </div>
          <div className="space-y-2">
            <label className="text-xs uppercase text-muted-foreground">Imagen del Personaje</label>
            <Card>
                <CardContent className="p-4 flex items-center justify-center min-h-[150px]">
                    {characterImage ? (
                        <Image src={characterImage} alt="Character" width={150} height={150} className="object-contain max-h-[150px] w-auto"/>
                    ) : (
                        <div className="text-center text-muted-foreground text-xs">
                            <ImageIcon className="mx-auto mb-2 h-8 w-8"/>
                            <p>Sin Imagen</p>
                        </div>
                    )}
                </CardContent>
            </Card>
            <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
            <Button variant="outline" size="sm" className="w-full" onClick={triggerFileSelect}>
                <Upload className="mr-2 h-4 w-4"/> Subir Imagen
            </Button>
          </div>
          <div className="space-y-2">
              <label className="text-xs uppercase text-muted-foreground">Vista Previa del Prompt</label>
              <Textarea 
                value={editablePrompt} 
                onChange={handleEditablePromptChange}
                rows={4} 
                className="!text-sm" 
              />
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => handleCopy(editablePrompt)} className="flex-1">
                  <Copy className="h-4 w-4 mr-1" /> Copiar
                </Button>
                <Button size="sm" variant="outline" onClick={handleImprovePrompt} disabled={isImprovingPrompt} className="flex-1">
                  {isImprovingPrompt ? <Loader className="animate-spin h-4 w-4 mr-1" /> : <Sparkles className="h-4 w-4 mr-1" />} Mejorar
                </Button>
              </div>
          </div>
        </div>
      );
    }

    return (
       <Accordion 
          type="single" 
          collapsible 
          className="w-full space-y-2"
          value={activeAccordionItem}
          onValueChange={setActiveAccordionItem}
       >
        {currentStepInfo.categories.map(category => {
          const isMulti = isCategoryMultiSelect(category);
          return (
            <AccordionItem 
                value={category} 
                key={category} 
                className="border-b-0"
                ref={el => accordionRefs.current[category] = el}
            >
              <AccordionTrigger>
                 <CardHeader className="p-3 w-full text-left">
                  <CardTitle className="text-sm">{category.replace(/-/g, ' ')}</CardTitle>
                </CardHeader>
              </AccordionTrigger>
              <AccordionContent>
                <CategorySelection 
                  category={category}
                  config={config}
                  getOptionsForCategory={getOptionsForCategory}
                  onSelect={handleSelectionAndAdvance}
                  isMultiSelect={isMulti}
                />
              </AccordionContent>
            </AccordionItem>
          )
        })}
      </Accordion>
    );
  };

  return (
    <main className="bg-background text-foreground min-h-screen font-body">
      <div className="container mx-auto max-w-2xl h-screen flex flex-col p-4">
        <header className="flex items-center justify-between py-2 border-b shrink-0">
          <div className="flex items-center gap-2">
            <Link href="/gallery" passHref>
              <Button variant="ghost" size="icon"><ArrowLeft/></Button>
            </Link>
            <h1 className="text-lg uppercase hidden sm:block">Nuevo Personaje</h1>
          </div>
          <div className="flex items-center gap-2">
            <Button 
                variant="ghost"
                size="icon"
                onClick={toggleContentMode}
                title={`Cambiar a modo ${contentMode === 'sfw' ? 'NSFW' : 'SFW'}`}
            >
                {contentMode === 'sfw' ? <ShieldCheck /> : <ShieldAlert />}
            </Button>
            <Button variant="ghost" size="icon" onClick={() => handleRandomize(currentStepInfo.categories)}><Dices /></Button>
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="ghost" size="icon"><Loader /></Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Cargar Personaje</DialogTitle>
                </DialogHeader>
                 <ScrollArea className="max-h-60 pr-4 -mr-4">
                  <div className="space-y-2">
                    {presets.length > 0 ? presets.map((preset) => (
                      <div key={preset.name} className="flex items-center justify-between p-2 border rounded bg-card">
                        <span className="text-sm truncate pr-2">{preset.name}</span>
                        <div className="flex gap-2">
                          <DialogClose asChild>
                            <Button size="sm" onClick={() => handleLoadPreset(preset)}>Cargar</Button>
                          </DialogClose>
                        </div>
                      </div>
                    )) : (
                      <p className="text-sm text-muted-foreground text-center py-4">Aún no hay personajes guardados.</p>
                    )}
                  </div>
                </ScrollArea>
              </DialogContent>
            </Dialog>
          </div>
        </header>

        <div className="flex-1 flex flex-col py-4 overflow-hidden">
            <div className="shrink-0 space-y-2 mb-4">
                <Progress value={progressValue} />
                <h2 className="text-center uppercase text-sm">{currentStepInfo.title}</h2>
            </div>
            
            <ScrollArea className="flex-1 pr-3 -mr-3">
                {renderStepContent()}
            </ScrollArea>
        </div>

        <footer className="shrink-0 flex gap-2 items-center pt-4 border-t">
            <Button 
                variant="outline"
                onClick={() => setStep(s => Math.max(0, s - 1))}
                disabled={step === 0}
                className="flex-1"
            >
              <ArrowLeft className="h-4 w-4 mr-2"/>
              Atrás
            </Button>
            {step < wizardSteps.length - 1 ? (
                <Button onClick={() => setStep(s => Math.min(wizardSteps.length - 1, s + 1))} className="flex-1">
                    Siguiente
                    <ArrowRight className="h-4 w-4 ml-2"/>
                </Button>
            ) : (
                <Dialog>
                    <DialogTrigger asChild>
                        <Button className="flex-1" disabled={!presetName}>
                          <Save className="h-4 w-4 mr-2"/>
                          Guardar Personaje
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Confirmar Guardado</DialogTitle>
                        </DialogHeader>
                        <p>¿Estás seguro de que quieres guardar "{presetName}"?</p>
                        <DialogFooter>
                            <DialogClose asChild>
                                <Button variant="outline">Cancelar</Button>
                            </DialogClose>
                             <Link href="/gallery" passHref>
                                <Button onClick={handleSave}>Confirmar y Salir</Button>
                             </Link>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            )}
        </footer>
      </div>
    </main>
  );
}
