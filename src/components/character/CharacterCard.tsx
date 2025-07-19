
'use client';

import type { Preset } from '@/lib/types';
import Link from 'next/link';
import { ImageIcon } from 'lucide-react';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';

interface CharacterCardProps extends React.HTMLAttributes<HTMLDivElement> {
  preset: Preset;
  authorName?: string;
  postDescription?: string;
  children?: React.ReactNode;
}

export function CharacterCard({ preset, authorName, postDescription, children, className, ...props }: CharacterCardProps) {
  const primaryImage = preset.images && preset.images.length > 0 ? preset.images[0].url : null;
  const hasImages = !!primaryImage && !primaryImage.includes('placehold.co');
  
  return (
    <Card className={`group relative w-full h-full overflow-hidden ${className || ''}`} {...props}>
        <Link href={`/character/${preset.id}`} className="block w-full h-full">
            {hasImages ? (
                <img
                    src={primaryImage!}
                    alt={preset.name}
                    className="w-full h-full object-cover aspect-[4/5] transition-transform duration-300 group-hover:scale-105"
                    data-ai-hint="character art"
                    loading="lazy"
                />
            ) : (
                <div className="w-full aspect-[4/5] bg-muted flex flex-col items-center justify-center text-muted-foreground p-4">
                    <ImageIcon className="h-12 w-12 mb-2" />
                </div>
            )}
        </Link>
        <div className="absolute bottom-0 left-0 w-full p-4 bg-gradient-to-t from-black/80 via-black/50 to-transparent">
             <CardTitle className="text-lg text-primary-foreground drop-shadow-lg">{preset.name}</CardTitle>
             {authorName && <p className="text-xs text-primary-foreground/80">{authorName}</p>}
        </div>
        {children && <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300">{children}</div>}
    </Card>
  );
}

// A simple button for viewing details, designed to be a child of CharacterCard
export function ViewDetailsButton({ presetId, t }: { presetId: string, t: (key: string) => string }) {
    return (
        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <Link href={`/character/${presetId}`} className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2">
                {t('viewDetails')}
            </Link>
        </div>
    )
}
