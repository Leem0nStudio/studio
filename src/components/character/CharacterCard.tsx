
'use client';

import type { Preset } from '@/lib/types';
import Link from 'next/link';
import { ImageIcon } from 'lucide-react';

interface CharacterCardProps extends React.HTMLAttributes<HTMLDivElement> {
  preset: Preset;
}

export function CharacterCard({ preset, ...props }: CharacterCardProps) {
  const primaryImage = preset.images && preset.images.length > 0 ? preset.images[0].url : null;
  const hasImages = !!primaryImage && !primaryImage.includes('placehold.co');
  
  return (
    <div {...props}>
        <Link href={`/character/${preset.id}`} className="block w-full">
            {hasImages ? (
                <img
                    src={primaryImage!}
                    alt={preset.name}
                    className="w-full h-auto object-cover aspect-square"
                    data-ai-hint="character art"
                    loading="lazy"
                />
            ) : (
                <div className="w-full aspect-square bg-muted flex flex-col items-center justify-center text-muted-foreground p-4">
                    <ImageIcon className="h-12 w-12 mb-2" />
                    <p className="text-center text-sm">{preset.name}</p>
                </div>
            )}
        </Link>
    </div>
  );
}
