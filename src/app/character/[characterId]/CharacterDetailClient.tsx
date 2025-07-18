
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import type { Preset } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Languages, ImageIcon, AlertTriangle } from 'lucide-react';
import { useI18n } from '@/app/i18n';
import { resolvePrompt } from '@/lib/prompt-resolver';
import { Skeleton } from '@/components/ui/skeleton';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { cn } from '@/lib/utils';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { firestore } from '@/lib/firebase';
import { doc, getDoc } from 'firebase/firestore';

function CharacterDetailSkeleton() {
  return (
    <div className="container mx-auto max-w-4xl p-4">
      <div className="flex items-center justify-between mb-4">
        <Skeleton className="h-10 w-32" />
        <Skeleton className="h-10 w-10" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="relative">
          <Skeleton className="w-full aspect-square" />
        </div>
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <Skeleton className="h-8 w-3/4" />
            </CardHeader>
            <CardContent className="space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <Skeleton className="h-8 w-1/4" />
            </CardHeader>
            <CardContent className="space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}


export default function CharacterDetailClient({ characterId }: { characterId: string; }) {
  const { t, setLanguage, currentLanguage } = useI18n();
  const [character, setCharacter] = useState<Preset | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [revealedImages, setRevealedImages] = useState<Record<number, boolean>>({});

  useEffect(() => {
    const fetchCharacter = async () => {
      // This is the critical fix: Ensure firestore object is available before using it.
      if (!firestore) {
        setError(t('characterNotFound')); // Or a more specific "db not ready" message
        setLoading(false);
        return;
      }
      
      if (!characterId) {
        setError(t('characterNotFound'));
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);
      try {
        const charDocRef = doc(firestore, 'presets', characterId);
        const charDoc = await getDoc(charDocRef);
        
        if (charDoc.exists()) {
            const data = charDoc.data();
            if (data?.createdAt?.toDate) {
                data.createdAt = data.createdAt.toDate().toISOString();
            }
            setCharacter({ id: charDoc.id, ...data } as Preset);
        } else {
            setError(t('characterNotFound'));
        }
      } catch (e: any) {
        console.error("Failed to fetch character details:", e);
        setError(e.message);
      } finally {
        setLoading(false);
      }
    };

    // The dependency array now includes `firestore` itself.
    // The effect will re-run if `firestore` changes from undefined to a value.
    fetchCharacter();
  }, [characterId, t, firestore]);

  const toggleLanguage = () => {
    setLanguage(currentLanguage === 'en' ? 'es' : 'en');
  };

  const revealImage = (index: number) => {
    setRevealedImages(prev => ({ ...prev, [index]: true }));
  };

  if (loading) {
    return <CharacterDetailSkeleton />;
  }

  if (error || !character) {
    return (
      <div className="text-center py-16">
        <h2 className="text-xl uppercase">{error ? t('error') : t('characterNotFound')}</h2>
        <p className="text-muted-foreground mt-2">{error || t('characterNotFoundDesc')}</p>
        <Link href="/feed">
          <Button className="mt-4">{t('backToFeed')}</Button>
        </Link>
      </div>
    );
  }
  
  const displayConfig = character.images?.[0]?.config || character.baseConfig;
  const prompt = resolvePrompt(displayConfig);

  return (
    <div className="container mx-auto max-w-4xl p-4 font-body">
      <div className="flex items-center justify-between mb-4">
        <Link href="/feed">
          <Button variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" />
            {t('backToFeed', {_default: 'Back to Feed'})}
          </Button>
        </Link>
        <Button variant="ghost" size="icon" onClick={toggleLanguage} title={t('toggleLanguage')}>
          <Languages />
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="relative">
          <Carousel className="w-full">
            <CarouselContent>
              {character.images && character.images.length > 0 ? (
                character.images.map((img, index) => {
                  const isRevealed = revealedImages[index] || false;
                  const isNsfw = img.isNsfw === true;
                  
                  return (
                    <CarouselItem key={index}>
                      <div className="space-y-2">
                        <div className="p-1 flex items-center justify-center bg-black/10 aspect-square relative rounded-md overflow-hidden">
                          <img
                            src={img.url.includes('placehold.co') ? `${img.url}?text=Image+${index + 1}` : img.url}
                            alt={`${character.name} - Image ${index + 1}`}
                            className={cn(
                              "object-contain w-full h-full",
                              isNsfw && !isRevealed && "blur-lg"
                            )}
                          />
                          {isNsfw && !isRevealed && (
                            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50 text-center text-primary-foreground p-4">
                              <AlertTriangle className="h-10 w-10 mb-4" />
                              <p className="text-sm mb-4">{t('nsfwContentWarning', { _default: "This content is marked as potentially sensitive."})}</p>
                              <Button onClick={() => revealImage(index)}>{t('showContent', { _default: 'Show Content' })}</Button>
                            </div>
                          )}
                        </div>
                        {img.generationParams && (
                           <Accordion type="single" collapsible className="w-full">
                            <AccordionItem value="item-1" className="border bg-card rounded-md px-4">
                              <AccordionTrigger className="text-sm py-3">{t('generationDetails')}</AccordionTrigger>
                              <AccordionContent>
                                <div className="space-y-2 text-xs text-muted-foreground">
                                    <p><strong>{t('prompt')}:</strong> {img.generationParams.prompt}</p>
                                    {img.generationParams.negativePrompt && <p><strong>{t('negativePrompt')}:</strong> {img.generationParams.negativePrompt}</p>}
                                    {img.generationParams.seed && <p><strong>Seed:</strong> {img.generationParams.seed}</p>}
                                    {img.generationParams.sampler && <p><strong>Sampler:</strong> {img.generationParams.sampler}</p>}
                                    {img.generationParams.cfgScale && <p><strong>CFG Scale:</strong> {img.generationParams.cfgScale}</p>}
                                    {img.generationParams.steps && <p><strong>Steps:</strong> {img.generationParams.steps}</p>}
                                    {img.generationParams.clipSkip && <p><strong>Clip Skip:</strong> {img.generationParams.clipSkip}</p>}
                                    {img.generationParams.baseModel && <p><strong>Model:</strong> {img.generationParams.baseModel}</p>}
                                </div>
                              </AccordionContent>
                            </AccordionItem>
                          </Accordion>
                        )}
                      </div>
                    </CarouselItem>
                  )
                })
              ) : (
                 <CarouselItem>
                    <div className="flex items-center justify-center h-[500px] text-center text-muted-foreground bg-black/10 rounded-md">
                      <ImageIcon className="mx-auto mb-2 h-10 w-10"/>
                    </div>
                 </CarouselItem>
              )}
            </CarouselContent>
            {character.images && character.images.length > 1 && (
                <>
                    <CarouselPrevious />
                    <CarouselNext />
                </>
            )}
          </Carousel>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>{character.name}</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="whitespace-pre-wrap">{character.story || t('noStory')}</CardDescription>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t('prompt')}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground whitespace-pre-wrap">{prompt}</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
