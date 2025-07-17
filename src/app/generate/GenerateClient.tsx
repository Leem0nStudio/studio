
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Wand2 } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

// This is the initial placeholder for our dedicated image generation page.
// We will build out its functionality in the next steps.
export default function GenerateClient() {
  const { t } = useI18n();

  return (
    <div className="container mx-auto max-w-4xl p-4 font-body">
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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Left column for controls and settings */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{t('characterSelection')}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">{t('characterSelectionDesc')}</p>
              {/* Character selection dropdown will go here */}
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>{t('prompt')}</CardTitle>
            </CardHeader>
            <CardContent>
              {/* Prompt and negative prompt textareas will go here */}
            </CardContent>
          </Card>

          <Button className="w-full" size="lg">
            <Wand2 className="mr-2 h-5 w-5" />
            {t('generate')}
          </Button>
        </div>

        {/* Right column for displaying the generated image */}
        <div className="space-y-4">
           <Card className="aspect-square flex items-center justify-center bg-muted/50 border-2 border-dashed">
             <div className="text-center text-muted-foreground">
                <p>{t('imagePreviewHere')}</p>
             </div>
           </Card>
        </div>
      </div>
    </div>
  );
}
