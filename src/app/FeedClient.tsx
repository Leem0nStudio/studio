
'use client';

import type { Preset } from '@/lib/types';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Languages, LogIn, User } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { useAuth, isFirebaseConfigured } from '@/lib/firebase';
import { Skeleton } from '@/components/ui/skeleton';
import { CharacterCard, ViewDetailsButton } from '@/components/character/CharacterCard';

// This component now receives presets as a prop and is only responsible for rendering UI and client-side interactions.
export default function FeedClient({ initialPresets }: { initialPresets: Preset[] }) {
  const { t, setLanguage, currentLanguage } = useI18n();
  const { user, loading: authLoading } = useAuth();

  const toggleLanguage = () => {
    setLanguage(currentLanguage === 'en' ? 'es' : 'en');
  };

  const renderContent = () => {
    // We can still show a loading skeleton while auth state is being resolved.
    if (isFirebaseConfigured && authLoading) {
      return (
        <div className="grid grid-cols-1 justify-items-center sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="w-full max-w-sm space-y-2">
              <Skeleton className="aspect-square w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ))}
        </div>
      );
    }

    if (initialPresets.length > 0) {
      return (
        <div className="grid grid-cols-1 justify-items-center sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {initialPresets.map(preset => (
            <CharacterCard key={preset.id} preset={preset} t={t}>
              <ViewDetailsButton presetId={preset.id!} t={t} />
            </CharacterCard>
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
          { user ? (
              <Link href="/gallery">
               <Button variant="outline"><User className="mr-2 h-4 w-4" /> {t('characterGallery')}</Button>
             </Link>
           ) : (
            isFirebaseConfigured ? (
              <Link href="/login">
                <Button>
                  <LogIn className="mr-2 h-4 w-4" /> {t('signIn')}
                </Button>
              </Link>
            ) : null
           )
          }
        </div>
      </div>
      {renderContent()}
    </div>
  );
}
