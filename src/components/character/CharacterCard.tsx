
'use client';

import type { Preset } from '@/lib/types';
import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent, CardDescription, CardFooter, CardTitle } from '@/components/ui/card';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { ImageIcon } from 'lucide-react';

interface CharacterCardProps {
  preset: Preset;
  children?: React.ReactNode;
  t: (key: string, options?: any) => string;
}

export function CharacterCard({ preset, children, t }: CharacterCardProps) {
  const hasImages = preset.images && preset.images.length > 0;

  return (
    <Card className="w-full max-w-sm overflow-hidden flex flex-col">
      <CardContent className="p-0 relative aspect-square">
        {hasImages ? (
            <Carousel className="w-full h-full">
                <CarouselContent>
                {preset.images.map((img, index) => (
                    <CarouselItem key={index} className="relative w-full h-full">
                        <Image
                            src={img.url}
                            alt={`${preset.name} - Image ${index + 1}`}
                            fill
                            className="object-cover"
                            data-ai-hint="character art"
                        />
                    </CarouselItem>
                ))}
                </CarouselContent>
                {preset.images.length > 1 && (
                <>
                    <CarouselPrevious className="absolute left-2" />
                    <CarouselNext className="absolute right-2" />
                </>
                )}
            </Carousel>
        ) : (
            <div className="w-full h-full bg-muted flex flex-col items-center justify-center text-muted-foreground p-4">
                <ImageIcon className="h-12 w-12 mb-2" />
                <span>{t('noImagesAdded', { _default: 'No Images Added' })}</span>
            </div>
        )}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/50 to-transparent p-4">
          <CardTitle className="text-primary-foreground drop-shadow-lg">{preset.name}</CardTitle>
          <CardDescription className="text-primary-foreground/80 text-xs pt-1 line-clamp-2 drop-shadow-md">{preset.story || t('noStory')}</CardDescription>
        </div>
      </CardContent>
      {children && (
        <CardFooter className="p-2 border-t shrink-0 flex flex-col gap-1">
            {children}
        </CardFooter>
      )}
    </Card>
  );
}

export function ViewDetailsButton({ presetId, t }: { presetId: string, t: (key: string) => string}) {
    return (
        <Link href={`/character/${characterId}`} className="w-full">
            <button className="w-full h-9 px-3 uppercase text-xs font-medium bg-primary text-primary-foreground border-3 border-primary hover:bg-primary/90">
                {t('viewDetails')}
            </button>
        </Link>
    )
}
