
'use client';

import type { Preset } from '@/lib/types';
import Link from 'next/link';
import { ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface CharacterCardProps extends React.HTMLAttributes<HTMLDivElement> {
  preset: Partial<Preset> & { name: string; images?: { url: string }[] };
  authorName?: string;
  postDescription?: string;
  children?: React.ReactNode;
}

export function CharacterCard({ preset, authorName, postDescription, children, ...props }: CharacterCardProps) {
  const primaryImage = preset.images && preset.images.length > 0 ? preset.images[0].url : null;
  const hasImages = !!primaryImage;
  
  return (
    <div {...props} className="inline-block w-full break-inside-avoid-column relative overflow-hidden border-3 border-border/20 bg-card">
        <Link href={`/character/${preset.originalPresetId || preset.id}`} className="block">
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
                </div>
            )}

            {/* Always visible text overlay at the bottom */}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-4">
                <h3 className="text-sm font-medium leading-none tracking-tight uppercase text-primary-foreground drop-shadow-lg truncate">{preset.name}</h3>
                {authorName && <p className="text-xs text-muted-foreground/80 mt-1">by {authorName}</p>}
                {postDescription && <p className="text-xs text-primary-foreground/90 mt-2 line-clamp-2">{postDescription}</p>}
            </div>
        </Link>
        
        {/* Actions are rendered below the image link block */}
        {children && (
            <div className="p-2 bg-card border-t border-border">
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
