
'use client';

import { useMemo } from 'react';
import type { Preset } from '@/lib/types';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Languages, LogIn, User } from 'lucide-react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import Image from 'next/image';
import { useI18n } from '@/lib/i18n';
import { useAuth, firestore, isFirebaseConfigured } from '@/lib/firebase';
import { useCollection } from 'react-firebase-hooks/firestore';
import { collection, query, where } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';

function CharacterCard({ preset, t }: { preset: Preset, t: (key: string, options?: any) => string }) {
  return (
    <Card className="flex flex-col w-full max-w-sm">
      <CardHeader>
        <CardTitle>{preset.name}</CardTitle>
        <CardDescription className="text-xs pt-2 line-clamp-2">{preset.story || t('noStory')}</CardDescription>
      </CardHeader>
      <CardContent className="flex-grow flex items-center justify-center bg-black/20 p-0">
        {preset.images && preset.images.length > 0 ? (
          <div className="p-1 flex items-center justify-center h-[250px]">
            <Image 
                src={preset.images[0].url} 
                alt={preset.name} 
                width={250} 
                height={250} 
                className="object-contain max-h-full w-auto"
                data-ai-hint="character art"
            />
          </div>
        ) : (
          <div className="flex items-center justify-center h-[250px] text-center text-muted-foreground text-sm p-8">
            <p>{t('noImage')}</p>
          </div>
        )}
      </CardContent>
      <CardFooter className="p-2 border-t-3">
        {/* Placeholder for future actions like view details, save, etc. */}
        <Button variant="outline" size="sm" className="w-full" disabled>
          {t('viewDetails')}
        </Button>
      </CardFooter>
    </Card>
  );
}

export default function FeedClient() {
  const { t, setLanguage, currentLanguage } = useI18n();
  const { user, loading: authLoading, signInWithGoogle } = useAuth();
  const { toast } = useToast();

  const presetsQuery = useMemo(() => {
    // Only query if firebase is configured.
    if (!isFirebaseConfigured || !firestore) return undefined;
    return query(collection(firestore, 'presets'), where('isPublic', '==', true));
  }, []);

  const [value, collectionLoading, error] = useCollection(presetsQuery);

  const presets = useMemo(() => {
    if (!value) return [];
    return value.docs.map(doc => ({ id: doc.id, ...doc.data() } as Preset));
  }, [value]);

  const toggleLanguage = () => {
    setLanguage(currentLanguage === 'en' ? 'es' : 'en');
  };

  const handleSignIn = async () => {
    try {
      await signInWithGoogle();
    } catch (e: any) {
        toast({
            title: t('error'),
            description: e.message,
            variant: 'destructive',
        });
    }
  };

  const renderContent = () => {
    // Show loading skeleton only if firebase is configured and we are fetching
    if (isFirebaseConfigured && (collectionLoading || authLoading)) {
      return (
        <div className="grid grid-cols-1 justify-items-center md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="w-full max-w-sm space-y-2">
              <Skeleton className="h-8 w-1/2" />
              <Skeleton className="h-6 w-full" />
              <Skeleton className="h-[250px] w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ))}
        </div>
      );
    }

    if (error) {
      return <div className="text-center text-destructive">{t('errorLoading', { entity: t('characters') })}: {error.message}</div>;
    }

    if (presets.length > 0) {
      return (
        <div className="grid grid-cols-1 justify-items-center md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {presets.map(preset => (
            <CharacterCard key={preset.id} preset={preset} t={t} />
          ))}
        </div>
      );
    }

    return (
      <div className="text-center py-16 border-3 border-dashed border-border">
        <h2 className="text-xl uppercase">{t('noPublicCharacters')}</h2>
        <p className="text-muted-foreground mt-2">{t('noPublicCharactersDesc')}</p>
      </div>
    );
  };

  return (
    <div className="container mx-auto max-w-7xl p-4 font-body">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl uppercase">{t('communityFeed')}</h1>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={toggleLanguage} title={t('toggleLanguage')}><Languages /></Button>
          {isFirebaseConfigured ? (
             user ? (
                <Link href="/gallery">
                 <Button variant="outline"><User className="mr-2 h-4 w-4" /> {t('characterGallery')}</Button>
               </Link>
             ) : (
               <Button onClick={handleSignIn} disabled={!isFirebaseConfigured}>
                 <LogIn className="mr-2 h-4 w-4" /> {t('signIn')}
               </Button>
             )
          ) : (
            <Link href="/gallery">
                 <Button variant="outline"><User className="mr-2 h-4 w-4" /> {t('characterGallery')}</Button>
            </Link>
          )}
        </div>
      </div>
      {renderContent()}
    </div>
  );
}
