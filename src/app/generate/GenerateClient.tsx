
'use client';

import { useState, useMemo, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Wand2, Loader, RotateCcw, CheckCircle } from 'lucide-react';
import { useI18n } from '@/app/i18n';
import { useCharacterPresets } from '@/hooks/useCharacterPresets';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { Preset, LoRA, CivitaiModel, CustomResource, GenerateImageInput, Network } from '@/lib/types';
import { resolvePrompt } from '@/lib/prompt-resolver';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/lib/firebase';
import { useToast } from '@/hooks/use-toast';
import { useRouter, useSearchParams } from 'next/navigation';
import { useUserData } from '@/hooks/useUserData';
import { civitaiModels } from '@/lib/civitai-models';
import { availableLoras } from '@/lib/civitai-loras';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { extractIdsFromCivitaiUrl } from '@/lib/civitai-helper';


const defaultGenerationParams = {
  cfgScale: 7,
  steps: 20,
  quantity: 1,
};

export default function GenerateClient() {
  const { t } = useI18n();
  const { presets, loading: presetsLoading } = useCharacterPresets();
  const { user, loading: authLoading, getIdToken } = useAuth();
  const { userData } = useUserData();
  const { toast } = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [selectedPreset, setSelectedPreset] = useState<Preset | null>(null);
  const [selectedModel, setSelectedModel] = useState<CivitaiModel>(civitaiModels[0]);
  
  const [prompt, setPrompt] = useState('');
  const [negativePrompt, setNegativePrompt] = useState('(deformed, mutated hands, bad quality, low quality, worst quality)');
  
  const [width, setWidth] = useState(1024);
  const [height, setHeight] = useState(1024);
  const [cfgScale, setCfgScale] = useState(defaultGenerationParams.cfgScale);
  const [steps, setSteps] = useState(defaultGenerationParams.steps);
  const [quantity, setQuantity] = useState(defaultGenerationParams.quantity);

  const [activeLoras, setActiveLoras] = useState<Record<string, { weight: number }>>({});
  
  const [customResource, setCustomResource] = useState<CustomResource>({ url: '', type: 'checkpoint', baseModel: 'SDXL', weight: 0.8 });
  
  const [isGenerating, setIsGenerating] = useState(false);
  

  useEffect(() => {
    const presetId = searchParams.get('preset');
    if (presetId && presets.length > 0) {
      const foundPreset = presets.find(p => p.id === presetId);
      if (foundPreset) {
        handlePresetChange(foundPreset.id!);
      }
    }
  }, [searchParams, presets]);
  
  useEffect(() => {
    // Set initial dimensions based on the default selected model
    if (selectedModel) {
        if (selectedModel.baseModel === 'SDXL') {
            setWidth(1024);
            setHeight(1024);
        } else {
            setWidth(512);
            setHeight(768);
        }
    }
  }, [selectedModel]);

  const handleResetParams = () => {
    setCfgScale(defaultGenerationParams.cfgScale);
    setSteps(defaultGenerationParams.steps);
    setQuantity(defaultGenerationParams.quantity);
    setActiveLoras({});
    setCustomResource({ url: '', type: 'checkpoint', baseModel: 'SDXL', weight: 0.8 });
    if(selectedPreset) {
      setPrompt(resolvePrompt(selectedPreset.baseConfig));
    }
  };

  const handlePresetChange = (presetId: string) => {
    const preset = presets.find(p => p.id === presetId);
    if (preset) {
      setSelectedPreset(preset);
      setPrompt(resolvePrompt(preset.baseConfig));
      router.replace(`/generate?preset=${presetId}`, { scroll: false });
    }
  };

  const handleModelSelect = (model: CivitaiModel) => {
    setSelectedModel(model);
    if (model.baseModel === 'SDXL') {
      setWidth(1024);
      setHeight(1024);
    } else { // Default to SD 1.5 dimensions
      setWidth(512);
      setHeight(768);
    }
  };

  const handleToggleLora = (urn: string) => {
    const newLoras = { ...activeLoras };
    if (newLoras[urn]) {
      delete newLoras[urn];
    } else {
      newLoras[urn] = { weight: 0.8 };
    }
    setActiveLoras(newLoras);
  };
  
  const handleLoraWeightChange = (urn: string, newWeight: number[]) => {
    if (activeLoras[urn]) {
      setActiveLoras({
        ...activeLoras,
        [urn]: { weight: newWeight[0] },
      });
    }
  };

  const handleGenerateClick = async () => {
    if (!selectedPreset || !user) {
      toast({ title: t('error'), description: t('toastCharacterSelectionError'), variant: 'destructive'});
      return;
    }

    const civitaiApiKey = userData?.civitaiApiKey;
    if (!civitaiApiKey) {
      toast({ title: t('error'), description: t('toastCivitaiApiKeyMissing'), variant: 'destructive' });
      return;
    }
    
    let finalModelUrn = selectedModel.urn;
    const additionalNetworks: Network[] = Object.entries(activeLoras).map(([urn, { weight }]) => ({
      model: urn,
      type: 'LoRA',
      strength: weight,
    }));
    
    if (customResource.url.trim()) {
        const ids = extractIdsFromCivitaiUrl(customResource.url);
        if (!ids) {
            toast({ title: t('error'), description: "Invalid Civitai URL provided.", variant: 'destructive'});
            return;
        }

        const urn = `urn:air:${customResource.baseModel.toLowerCase()}:${customResource.type}:civitai:${ids.modelId}${ids.modelVersionId ? `@${ids.modelVersionId}`: ''}`;
        
        if (customResource.type === 'checkpoint') {
            finalModelUrn = urn;
        } else { // LoRA
            additionalNetworks.push({
                model: urn,
                type: 'LoRA',
                strength: customResource.weight
            });
        }
    }
    
    if (!finalModelUrn) {
      toast({ title: t('error'), description: "Please select or provide a generation model.", variant: 'destructive'});
      return;
    }


    setIsGenerating(true);
    try {
      const idToken = await getIdToken();
      const generationInput: GenerateImageInput = {
        prompt,
        negativePrompt,
        model: finalModelUrn,
        userId: user.uid,
        presetId: selectedPreset.id!,
        width,
        height,
        cfgScale,
        steps,
        quantity,
        additionalNetworks,
      };

      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${idToken}`,
        },
        body: JSON.stringify(generationInput),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.details || errorData.error || 'Failed to start image generation job.');
      }

      toast({ title: t('toastGenerationStarted'), description: t('toastGenerationStartedDesc') });
      router.push('/gallery');
    } catch (error) {
      console.error("Image generation failed:", error);
      toast({ title: t('error'), description: (error as Error).message, variant: 'destructive' });
    } finally {
      setIsGenerating(false);
    }
  };

  const isLoading = authLoading || presetsLoading;

  return (
    <div className="container mx-auto max-w-7xl p-4 font-body">
      <header className="flex items-center justify-start py-2 shrink-0 mb-4">
        <Link href="/gallery" passHref>
          <Button variant="ghost" size="icon" className="mr-2">
            <ArrowLeft />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-headline uppercase">{t('generateImages')}</h1>
          <p className="text-xs text-muted-foreground">{t('generateImagesDesc')}</p>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{t('characterSelection')}</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-10 w-full" />
              ) : (
                <Select onValueChange={handlePresetChange} value={selectedPreset?.id}>
                  <SelectTrigger>
                    <SelectValue placeholder={t('characterSelectionPlaceholder')} />
                  </SelectTrigger>
                  <SelectContent>
                    {presets.map(p => (
                      <SelectItem key={p.id} value={p.id!}>{p.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </CardContent>
          </Card>

          <Accordion type="multiple" defaultValue={['prompt', 'params']} className="w-full space-y-4">
            <Card>
                <AccordionItem value="prompt" className="border-none">
                    <AccordionTrigger className="p-6">
                        <CardTitle className="text-base">{t('prompt')}</CardTitle>
                    </AccordionTrigger>
                    <AccordionContent className="px-6 pb-6 space-y-4">
                        <Textarea value={prompt} onChange={e => setPrompt(e.target.value)} placeholder={t('promptPlaceholder')} rows={8} disabled={!selectedPreset}/>
                        <Textarea value={negativePrompt} onChange={e => setNegativePrompt(e.target.value)} placeholder={t('negativePromptPlaceholder')} rows={3} disabled={!selectedPreset}/>
                    </AccordionContent>
                </AccordionItem>
            </Card>
            
            <Card>
                <AccordionItem value="params" className="border-none">
                    <AccordionTrigger className="p-6">
                        <CardTitle className="text-base">Generation Parameters</CardTitle>
                    </AccordionTrigger>
                    <AccordionContent className="px-6 pb-6 space-y-6">
                        <div className="grid grid-cols-2 gap-4">
                             <div className="space-y-3">
                                <Label>Width</Label>
                                <Input type="number" value={width} onChange={e => setWidth(parseInt(e.target.value, 10))} />
                            </div>
                             <div className="space-y-3">
                                <Label>Height</Label>
                                <Input type="number" value={height} onChange={e => setHeight(parseInt(e.target.value, 10))} />
                            </div>
                        </div>
                        <div className="space-y-3">
                            <div className="flex justify-between items-center">
                                <Label>CFG Scale</Label>
                                <Input className="w-20 h-8" type="number" value={cfgScale} onChange={e => setCfgScale(parseFloat(e.target.value))} />
                            </div>
                            <Slider value={[cfgScale]} onValueChange={v => setCfgScale(v[0])} max={20} step={0.5} />
                        </div>
                        <div className="space-y-3">
                            <div className="flex justify-between items-center">
                                <Label>Steps</Label>
                                <Input className="w-20 h-8" type="number" value={steps} onChange={e => setSteps(parseInt(e.target.value, 10))} />
                            </div>
                            <Slider value={[steps]} onValueChange={v => setSteps(v[0])} max={100} step={1} />
                        </div>
                         <div className="space-y-3">
                            <Label>Quantity</Label>
                            <Input type="number" value={quantity} onChange={e => setQuantity(Math.max(1, parseInt(e.target.value, 10) || 1))} min="1" max="10"/>
                        </div>
                    </AccordionContent>
                </AccordionItem>
            </Card>

            <Card>
                <AccordionItem value="custom" className="border-none">
                    <AccordionTrigger className="p-6">
                        <CardTitle className="text-base">Custom Resources</CardTitle>
                    </AccordionTrigger>
                    <AccordionContent className="px-6 pb-6 space-y-6">
                        <div className="space-y-3">
                            <Label>Civitai URL</Label>
                            <Input 
                                placeholder="https://civitai.com/models/..." 
                                value={customResource.url} 
                                onChange={e => setCustomResource({...customResource, url: e.target.value})}
                            />
                        </div>
                         <div className="grid grid-cols-2 gap-4">
                             <div className="space-y-2">
                                <Label>Resource Type</Label>
                                <Select value={customResource.type} onValueChange={(v: 'checkpoint' | 'lora') => setCustomResource({...customResource, type: v})}>
                                    <SelectTrigger><SelectValue/></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="checkpoint">Model</SelectItem>
                                        <SelectItem value="lora">LoRA</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label>Base Model</Label>
                                <Select value={customResource.baseModel} onValueChange={(v: 'SDXL' | 'SD 1.5') => setCustomResource({...customResource, baseModel: v})}>
                                    <SelectTrigger><SelectValue/></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="SDXL">SDXL</SelectItem>
                                        <SelectItem value="SD 1.5">SD 1.5</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <div className="space-y-3" hidden={customResource.type !== 'lora'}>
                            <div className="flex justify-between items-center">
                                <Label>Custom LoRA Weight</Label>
                                <Input 
                                    className="w-20 h-8" 
                                    type="number" 
                                    value={customResource.weight} 
                                    onChange={e => setCustomResource({...customResource, weight: parseFloat(e.target.value)})}
                                />
                            </div>
                            <Slider 
                                value={[customResource.weight]} 
                                onValueChange={v => setCustomResource({...customResource, weight: v[0]})}
                                min={-1} max={2} step={0.05} 
                                disabled={!customResource.url.trim()}
                            />
                        </div>
                    </AccordionContent>
                </AccordionItem>
            </Card>
          </Accordion>

          <div className="flex items-center gap-2">
            <Button className="flex-1" size="lg" onClick={handleGenerateClick} disabled={isGenerating || !selectedPreset}>
              {isGenerating ? <Loader className="mr-2 h-5 w-5 animate-spin" /> : <Wand2 className="mr-2 h-5 w-5" />}
              {isGenerating ? t('generating') : t('generate')}
            </Button>
            <Button size="lg" variant="outline" onClick={handleResetParams} disabled={isGenerating}>
                <RotateCcw className="h-5 w-5" />
            </Button>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-8">
            <Card>
                <CardHeader>
                    <CardTitle>Model</CardTitle>
                    <CardDescription>Select a base model for generation. This will be overridden by a custom model URL.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Carousel opts={{ align: "start", slidesToScroll: "auto" }} className="w-full">
                        <CarouselContent className="-ml-2">
                        {civitaiModels.map((model) => (
                            <CarouselItem key={model.urn} className="pl-2 basis-1/3 md:basis-1/4 lg:basis-1/5">
                                <div className="relative cursor-pointer group" onClick={() => handleModelSelect(model)}>
                                    <img src={model.coverImage} alt={model.name} className={cn("aspect-[3/4] w-full object-cover rounded-md transition-all", selectedModel?.urn === model.urn && "ring-2 ring-primary ring-offset-2 ring-offset-background")} data-ai-hint="art style" />
                                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center p-1 text-center">
                                        {selectedModel?.urn === model.urn && <CheckCircle className="h-8 w-8 text-primary-foreground" />}
                                    </div>
                                    <div className="absolute top-1 right-1">
                                        {model.baseModel && <Badge>{model.baseModel}</Badge>}
                                    </div>
                                    <p className="text-xs mt-1 truncate">{model.name}</p>
                                </div>
                            </CarouselItem>
                        ))}
                        </CarouselContent>
                        <CarouselPrevious />
                        <CarouselNext />
                    </Carousel>
                </CardContent>
            </Card>
            
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">Additional Resources {Object.keys(activeLoras).length > 0 && <Badge>{Object.keys(activeLoras).length}</Badge>}</CardTitle>
                    <CardDescription>Select LoRAs to apply to your generation.</CardDescription>
                </CardHeader>
                <CardContent>
                     <Carousel opts={{ align: "start", slidesToScroll: "auto" }} className="w-full">
                        <CarouselContent className="-ml-2">
                        {availableLoras.map((lora) => (
                            <CarouselItem key={lora.urn} className="pl-2 basis-1/3 md:basis-1/4 lg:basis-1/5">
                                <div className="space-y-2">
                                    <div className="relative cursor-pointer group" onClick={() => handleToggleLora(lora.urn)}>
                                        <img src={lora.coverImage} alt={lora.name} className={cn("aspect-[3/4] w-full object-cover rounded-md transition-all", activeLoras[lora.urn] && "ring-2 ring-primary ring-offset-2 ring-offset-background")} data-ai-hint="art style" />
                                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                            {activeLoras[lora.urn] && <CheckCircle className="h-8 w-8 text-primary-foreground" />}
                                        </div>
                                         <p className="text-xs mt-1 truncate">{lora.name}</p>
                                    </div>
                                    {activeLoras[lora.urn] && (
                                        <div className="space-y-1">
                                            <div className="flex justify-between items-center text-xs">
                                                <Label>Weight</Label>
                                                <span>{activeLoras[lora.urn].weight.toFixed(2)}</span>
                                            </div>
                                            <Slider
                                                value={[activeLoras[lora.urn].weight]}
                                                onValueChange={(val) => handleLoraWeightChange(lora.urn, val)}
                                                min={-1} max={2} step={0.05}
                                            />
                                        </div>
                                    )}
                                </div>
                            </CarouselItem>
                        ))}
                        </CarouselContent>
                        <CarouselPrevious />
                        <CarouselNext />
                    </Carousel>
                </CardContent>
            </Card>

            <Card className="min-h-[40vh]">
                <CardHeader>
                <CardTitle>{t('characterImages')}</CardTitle>
                <CardDescription>{!selectedPreset ? t('selectCharacterToViewImages') : t('characterImagesDesc')}</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
                        {selectedPreset?.images?.map((image, index) => (
                            <div key={index} className="relative group aspect-square border border-input p-1 rounded-md">
                            <img src={image.url} alt={`Image ${index + 1}`} className="object-cover w-full h-full" />
                            </div>
                        ))}
                        {isGenerating && (
                            [...Array(quantity)].map((_, i) => (
                                <div key={`loading-${i}`} className="aspect-square flex items-center justify-center bg-muted/50 border-2 border-dashed rounded-md">
                                    <Loader className="h-8 w-8 animate-spin text-primary"/>
                                </div>
                            ))
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}

    
