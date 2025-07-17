
'use client';

import type { Preset } from '@/lib/types';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Languages, LogIn, User, AlertTriangle } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { useAuth, isFirebaseConfigured, firestore } from '@/lib/firebase';
import { Skeleton } from '@/components/ui/skeleton';
import { CharacterCard, ViewDetailsButton } from '@/components/character/CharacterCard';
import { useCollectionData } from 'react-firebase-hooks/firestore';
import { collection, query, where, limit } from 'firebase/firestore';
import { useMemo } from 'react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

// --- Sub-component for the Loading State ---
// This isolates the skeleton rendering logic, ensuring the `key` prop is correctly handled.
function FeedSkeleton() {
  return (
    <div className="columns-1 sm:columns-2 md:columns-3 lg:columns-4 gap-4 space-y-4">
      {[...Array(8)].map((_, i) => (
        <div key={`skeleton-${i}`} className="inline-block w-full break-inside-avoid-column">
          <Skeleton className="aspect-[3/4] w-full" />
        </div>
      ))}
    </div>
  );
}

// --- Sub-component for the Error State ---
function FeedError({ error, t }: { error: Error; t: (key: string, options?: any) => string }) {
  return (
    <Alert variant="destructive" className="mt-4 border-3">
      <AlertTriangle className="h-4 w-4" />
      <AlertTitle>{t('errorLoading', { entity: t('characters') })}</AlertTitle>
      <AlertDescription>
        {error.message}
        <p className="text-sm mt-4">{t('errorLoading', { entity: t('characters') })}</p>
      </AlertDescription>
    </Alert>
  );
}

// --- Sub-component for displaying content ---
function FeedContent({ presets, t }: { presets: Preset[]; t: (key: string, options?: any) => string }) {
  const validPresets = presets.filter(p => p && p.id);

  if (validPresets.length === 0) {
    return (
      <div className="text-center py-16 border-3 border-dashed border-border">
        <h2 className="text-xl uppercase">{t('noPublicCharacters')}</h2>
        <p className="text-muted-foreground mt-2">{t('noPublicCharactersDesc')}</p>
      </div>
    );
  }

  return (
    <div className="columns-1 sm:columns-2 md:columns-3 lg:columns-4 gap-4 space-y-4">
      {validPresets.map(preset => (
        <CharacterCard key={preset.id} preset={preset}>
          <ViewDetailsButton presetId={preset.id!} t={t} />
        </CharacterCard>
      ))}
    </div>
  );
}

// --- Main FeedClient Component ---
// Its only job is to orchestrate which sub-component to show.
export default function FeedClient() {
  const { t, setLanguage, currentLanguage } = useI18n();
  const { user, loading: authLoading } = useAuth();

  const presetsQuery = useMemo(() => {
    if (!firestore) return undefined;
    return query(collection(firestore, 'presets'), where('isPublic', '==', true), limit(20));
  }, []);

  const [presets, presetsLoading, error] = useCollectionData(presetsQuery, {
    idField: 'id',
  });

  const toggleLanguage = () => {
    setLanguage(currentLanguage === 'en' ? 'es' : 'en');
  };

  const isLoading = (isFirebaseConfigured && authLoading) || presetsLoading;

  return (
    <div className="container mx-auto max-w-7xl p-4 font-body">
      <header className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <h1 className="text-xl sm:text-2xl uppercase">{t('communityFeed')}</h1>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={toggleLanguage} title={t('toggleLanguage')}>
            <Languages />
          </Button>
          {user ? (
            <Link href="/gallery">
              <Button variant="outline">
                <User className="mr-0 sm:mr-2 h-4 w-4" />
                <span className="hidden sm:inline">{t('characterGallery')}</span>
              </Button>
            </Link>
          ) : isFirebaseConfigured ? (
            <Link href="/login">
              <Button>
                <LogIn className="mr-0 sm:mr-2 h-4 w-4" />
                 <span className="hidden sm:inline">{t('signIn')}</span>
              </Button>
            </Link>
          ) : null}
        </div>
      </header>

      <main>
        {isLoading ? (
          <FeedSkeleton />
        ) : error ? (
          <FeedError error={error} t={t} />
        ) : (
          <FeedContent presets={(presets as Preset[]) || []} t={t} />
        )}
      </main>
    </div>
  );
}
