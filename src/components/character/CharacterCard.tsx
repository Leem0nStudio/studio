
'use client';

import type { Preset } from '@/lib/types';
import Link from 'next/link';
import { ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface CharacterCardProps extends React.HTMLAttributes<HTMLDivElement> {
  preset: Preset;
  children?: React.ReactNode;
}

export function CharacterCard({ preset, children, ...props }: CharacterCardProps) {
  const primaryImage = preset.images && preset.images.length > 0 ? preset.images[0].url : null;
  const hasImages = !!primaryImage;
  
  return (
    <div {...props} className="inline-block w-full break-inside-avoid-column relative group overflow-hidden border-2 border-border/20 bg-card">
      {hasImages ? (
        <img
            src={primaryImage!}
            alt={preset.name}
            className="w-full h-auto object-cover"
            data-ai-hint="character art"
            loading="lazy"
        />
      ) : (
        <div className="w-full aspect-square bg-muted flex flex-col items-center justify-center text-muted-foreground p-4">
            <ImageIcon className="h-12 w-12 mb-2" />
        </div>
      )}

      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent p-4 transition-opacity duration-300 opacity-100 group-hover:opacity-0">
          <h3 className="text-sm font-medium leading-none tracking-tight uppercase text-primary-foreground drop-shadow-lg">{preset.name}</h3>
      </div>
      
      {children && (
        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
           {children}
        </div>
      )}
    </div>
  );
}

export function ViewDetailsButton({ presetId, t }: { presetId: string, t: (key: string) => string}) {
    return (
        <div className="absolute inset-0 flex items-center justify-center">
            <Link href={`/character/${presetId}`} passHref>
                <Button variant="outline">{t('viewDetails')}</Button>
            </Link>
        </div>
    )
}
