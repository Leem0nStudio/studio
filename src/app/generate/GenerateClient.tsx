
'use client';

import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Wand2, Loader, ImageIcon, Trash2 } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { useCharacterPresets } from '@/hooks/useCharacterPresets';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { Preset } from '@/lib/types';
import { resolvePrompt } from '@/lib/prompt-resolver';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/lib/firebase';
import { useToast } from '@/hooks/use-toast';
import { generateImage } from '@/ai/flows/generate-image-flow';
import { useRouter, useSearchParams } from 'next/navigation';
import { useUserData } from '@/hooks/useUserData';
import { civitaiModels } from '@/lib/civitai-models';

export default function GenerateClient() {
  const { t } = useI18n();
  const { presets, loading: presetsLoading, updatePreset } = useCharacterPresets();
  const { user, loading: authLoading } = useAuth();
  const { userData } = useUserData();
  const { toast } = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [selectedPreset, setSelectedPreset] = useState<Preset | null>(null);
  const [selectedModel, setSelectedModel] = useState<string>(civitaiModels[0].urn);
  const [prompt, setPrompt] = useState('');
  const [negativePrompt, setNegativePrompt] = useState('(deformed, mutated hands, bad quality, low quality, worst quality)');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);

  useEffect(() => {
    const presetId = searchParams.get('preset');
    if (presetId && presets.length > 0) {
      const foundPreset = presets.find(p => p.id === presetId);
      if (foundPreset) {
        handlePresetChange(presetId);
      }
    }
  }, [searchParams, presets]);

  const handlePresetChange = (presetId: string) => {
    const preset = presets.find(p => p.id === presetId);
    if (preset) {
      setSelectedPreset(preset);
      setPrompt(resolvePrompt(preset.baseConfig));
      router.replace(`/generate?preset=${presetId}`, { scroll: false });
    }
  };

  const handleGenerateClick = async () => {
    if (!selectedPreset || !user) {
      toast({
        title: t('error'),
        description: t('toastCharacterSelectionError'),
        variant: 'destructive',
      });
      return;
    }
    
    if (!selectedModel) {
      toast({
        title: t('error'),
        description: "Please select a generation model.",
        variant: 'destructive',
      });
      return;
    }

    const civitaiApiKey = userData?.civitaiApiKey;
    if (!civitaiApiKey) {
      toast({
        title: t('error'),
        description: t('toastCivitaiApiKeyMissing'),
        variant: 'destructive',
      });
      return;
    }

    setIsGenerating(true);
    try {
      await generateImage({
        prompt,
        negativePrompt,
        model: selectedModel,
        userId: user.uid,
        presetId: selectedPreset.id!,
        apiKey: civitaiApiKey,
      });
      toast({
        title: t('toastGenerationStarted'),
        description: t('toastGenerationStartedDesc'),
      });
    } catch (error) {
      console.error("Image generation failed:", error);
      toast({
        title: t('error'),
        description: (error as Error).message,
        variant: 'destructive',
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDeleteImage = async (imageUrl: string) => {
    if (!selectedPreset) return;
    
    setIsDeleting(imageUrl);
    const updatedImages = selectedPreset.images.filter(img => img.url !== imageUrl);
    const updatedPreset = { ...selectedPreset, images: updatedImages };
    
    try {
      await updatePreset(updatedPreset);
      setSelectedPreset(updatedPreset); // Update local state immediately
      toast({
        title: t('toastImageDeleted'),
        description: t('toastImageDeletedDesc'),
      });
    } catch (error) {
       console.error("Failed to delete image:", error);
       toast({
        title: t('error'),
        description: (error as Error).message,
        variant: 'destructive',
      });
    } finally {
      setIsDeleting(null);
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
        {/* Left column for controls and settings */}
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

          <Card>
            <CardHeader>
              <CardTitle>Generation Model</CardTitle>
            </CardHeader>
            <CardContent>
                <Select onValueChange={setSelectedModel} value={selectedModel}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a generation model" />
                  </SelectTrigger>
                  <SelectContent>
                    {civitaiModels.map(model => (
                      <SelectItem key={model.urn} value={model.urn}>{model.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>{t('prompt')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                value={prompt}
                onChange={e => setPrompt(e.target.value)}
                placeholder={t('promptPlaceholder')}
                rows={8}
                disabled={!selectedPreset}
              />
              <Textarea
                value={negativePrompt}
                onChange={e => setNegativePrompt(e.target.value)}
                placeholder={t('negativePromptPlaceholder')}
                rows={3}
                disabled={!selectedPreset}
              />
            </CardContent>
          </Card>

          <Button className="w-full" size="lg" onClick={handleGenerateClick} disabled={isGenerating || !selectedPreset}>
            {isGenerating ? <Loader className="mr-2 h-5 w-5 animate-spin" /> : <Wand2 className="mr-2 h-5 w-5" />}
            {isGenerating ? t('generating') : t('generate')}
          </Button>
        </div>

        {/* Right column for displaying the generated images */}
        <div className="lg:col-span-2 space-y-4">
          <Card className="min-h-[60vh]">
            <CardHeader>
              <CardTitle>{t('characterImages')}</CardTitle>
              <CardDescription>{t('characterImagesDesc')}</CardDescription>
            </CardHeader>
            <CardContent>
              {!selectedPreset ? (
                <div className="h-96 flex items-center justify-center bg-muted/50 border-2 border-dashed rounded-md">
                  <div className="text-center text-muted-foreground">
                    <p>{t('selectCharacterToViewImages')}</p>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
                  {selectedPreset.images?.map((image, index) => (
                    <div key={index} className="relative group aspect-square border border-input p-1 rounded-md">
                       <img src={image.url} alt={`Image ${index + 1}`} className="object-cover w-full h-full" />
                       <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                         <Button
                           size="icon"
                           variant="destructive"
                           onClick={() => handleDeleteImage(image.url)}
                           disabled={isDeleting === image.url}
                         >
                           {isDeleting === image.url ? <Loader className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4"/>}
                         </Button>
                       </div>
                    </div>
                  ))}
                  {isGenerating && (
                    <div className="aspect-square flex items-center justify-center bg-muted/50 border-2 border-dashed rounded-md">
                      <Loader className="h-8 w-8 animate-spin text-primary"/>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
