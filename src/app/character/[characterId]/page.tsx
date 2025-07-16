

'use client';

import { Suspense, use } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useDocument } from 'react-firebase-hooks/firestore';
import { doc } from 'firebase/firestore';
import { firestore } from '@/lib/firebase';
import type { Preset } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Languages, Bot, FileText, Wand2, Copy, Loader, ImageIcon } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { resolvePrompt } from '@/lib/prompt-resolver';
import { Skeleton } from '@/components/ui/skeleton';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';

function CharacterDetailClient({ characterId }: { characterId: string }) {
  const { t, setLanguage, currentLanguage } = useI18n();

  const [value, loading, error] = useDocument(
    doc(firestore!, 'presets', characterId)
  );
  
  const character = value?.data() as Preset | undefined;

  const toggleLanguage = () => {
    setLanguage(currentLanguage === 'en' ? 'es' : 'en');
  };

  if (loading) {
    return (
      <div className="container mx-auto max-w-4xl p-4 space-y-4">
        <Skeleton className="h-8 w-48" />
        <div className="grid md:grid-cols-2 gap-8">
            <Skeleton className="w-full aspect-square" />
            <div className="space-y-4">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-40 w-full" />
                <Skeleton className="h-10 w-full" />
            </div>
        </div>
      </div>
    );
  }

  if (error || !character) {
    return (
      <div className="text-center py-16">
        <h2 className="text-xl uppercase">{t('characterNotFound')}</h2>
        <p className="text-muted-foreground mt-2">{t('characterNotFoundDesc')}</p>
        <Link href="/">
          <Button className="mt-4">{t('backToFeed')}</Button>
        </Link>
      </div>
    );
  }
  
  const prompt = resolvePrompt(character.baseConfig);

  return (
    <div className="container mx-auto max-w-4xl p-4 font-body">
      <div className="flex items-center justify-between mb-4">
        <Link href="/">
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
        <div>
          <Carousel className="w-full">
            <CarouselContent>
              {character.images && character.images.length > 0 ? (
                character.images.map((img, index) => (
                  <CarouselItem key={index}>
                    <div className="p-1 flex items-center justify-center bg-black/10">
                        <Image
                            src={img.url}
                            alt={`${character.name} - Image ${index + 1}`}
                            width={500}
                            height={500}
                            className="object-contain max-h-[500px] w-auto"
                        />
                    </div>
                  </CarouselItem>
                ))
              ) : (
                 <CarouselItem>
                    <div className="flex items-center justify-center h-[500px] text-center text-muted-foreground bg-black/10">
                    <ImageIcon className="mx-auto mb-2 h-10 w-10"/>
                    </div>
                 </CarouselItem>
              )}
            </CarouselContent>
            {character.images && character.images.length > 1 && (
                <>
                    <CarouselPrevious className="absolute left-2" />
                    <CarouselNext className="absolute right-2" />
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


export default function CharacterDetailPage({ params }: { params: { characterId: string } }) {
    const { characterId } = use(Promise.resolve(params));
    return (
        <main className="bg-background text-foreground min-h-screen">
            <Suspense fallback={<div className="text-center p-8">Loading...</div>}>
                <CharacterDetailClient characterId={characterId} />
            </Suspense>
        </main>
    )
}
