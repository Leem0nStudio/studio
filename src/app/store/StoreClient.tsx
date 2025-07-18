
'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, CheckCircle2, Languages, Loader, ShoppingCart, ImageIcon } from 'lucide-react';
import { useI18n } from '@/app/i18n';
import { useDataPacks } from '@/hooks/useDataPacks';
import { useAuth, isFirebaseConfigured } from '@/lib/firebase';
import { useProStatus } from '@/hooks/useProStatus';
import { useToast } from '@/hooks/use-toast';
import { officialStorePacks } from '@/lib/store-packs';
import type { DataPack } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

function DataPackCard({
  pack,
  isOwned,
  isAcquiring,
  isPro,
  onAcquire,
  t
}: {
  pack: Omit<DataPack, 'id' | 'userId'>,
  isOwned: boolean,
  isAcquiring: boolean,
  isPro: boolean,
  onAcquire: () => void,
  t: (key: string, options?: any) => string
}) {
  const hasImage = !!pack.coverImage;

  return (
    <div className="inline-block w-full break-inside-avoid-column relative group overflow-hidden border-3 border-border/20 bg-card">
      {hasImage ? (
        <img
          src={pack.coverImage}
          alt={pack.name}
          className="w-full h-auto object-cover"
          data-ai-hint="fantasy art"
          loading="lazy"
        />
      ) : (
        <div className="w-full aspect-[4/5] bg-muted flex flex-col items-center justify-center text-muted-foreground p-4">
            <ImageIcon className="h-12 w-12 mb-2" />
        </div>
      )}
      
      <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity duration-300 p-4 flex flex-col justify-end">
          <CardTitle className="text-primary-foreground drop-shadow-lg !text-base">{t(pack.name, { _default: pack.name })}</CardTitle>
          <CardDescription className="text-muted-foreground/80 text-xs mb-4">{t(`${pack.name}_desc`, { _default: 'A collection of premium options.'})}</CardDescription>
          <Button
            className="w-full"
            disabled={isOwned || !isPro || isAcquiring}
            onClick={onAcquire}
          >
            {isAcquiring ? (
              <Loader className="h-4 w-4 animate-spin mr-2" />
            ) : isOwned ? (
              <CheckCircle2 className="h-4 w-4 mr-2" />
            ) : (
              <ShoppingCart className="h-4 w-4 mr-2" />
            )}
            {isAcquiring ? t('acquiring') : isOwned ? t('acquired') : t('acquire')}
          </Button>
      </div>

       <div className="absolute top-2 right-2">
            <Badge variant="premium">{t('premium')}</Badge>
       </div>
    </div>
  );
}


export default function StoreClient() {
  const { t, setLanguage, currentLanguage } = useI18n();
  const { dataPacks: userPacks, addDataPack, loading: packsLoading } = useDataPacks();
  const { isPro, loading: proStatusLoading } = useProStatus();
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const [acquiringPackId, setAcquiringPackId] = useState<string | null>(null);

  const ownedPackNames = useMemo(() => new Set(userPacks.map(p => p.name)), [userPacks]);

  const handleAcquirePack = async (pack: Omit<DataPack, 'id' | 'userId'>) => {
    if (!user) {
      toast({ title: t('error'), description: t('mustBeLoggedIn'), variant: 'destructive' });
      return;
    }
    if (!isPro) {
      toast({ title: t('proFeature'), description: t('proFeatureStoreDesc'), variant: 'destructive' });
      return;
    }

    setAcquiringPackId(pack.name);
    try {
      await addDataPack(pack);
      toast({ title: t('success'), description: t('toastPackAcquiredSuccess', { name: pack.name }) });
    } catch (e) {
      console.error("Failed to acquire pack", e);
      toast({ title: t('error'), description: (e as Error).message, variant: 'destructive' });
    } finally {
      setAcquiringPackId(null);
    }
  };

  const toggleLanguage = () => {
    setLanguage(currentLanguage === 'en' ? 'es' : 'en');
  };

  const isLoading = authLoading || proStatusLoading || packsLoading;

  const renderStoreContent = () => {
    if (isLoading) {
      return (
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 space-y-4">
          {[...Array(3)].map((_, i) => (
             <div key={i} className="inline-block w-full break-inside-avoid-column">
                <Skeleton className="aspect-[4/5] w-full" />
            </div>
          ))}
        </div>
      );
    }
    
    if (!isFirebaseConfigured || !user) {
        return (
             <Alert variant="destructive" className="border-3">
                <AlertTitle>{t('accessDenied')}</AlertTitle>
                <AlertDescription>
                    <p>{t('mustBeLoggedInStore')}</p>
                    <Link href="/login" className="mt-4 inline-block">
                        <Button>{t('signIn')}</Button>
                    </Link>
                </AlertDescription>
            </Alert>
        )
    }

    return (
      <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 space-y-4">
        {officialStorePacks.map((pack) => {
          const isOwned = ownedPackNames.has(pack.name);
          const isAcquiring = acquiringPackId === pack.name;

          return (
            <DataPackCard
              key={pack.name}
              pack={pack}
              isOwned={isOwned}
              isAcquiring={isAcquiring}
              isPro={isPro}
              onAcquire={() => handleAcquirePack(pack)}
              t={t}
            />
          );
        })}
      </div>
    );
  };

  return (
    <div className="container mx-auto max-w-7xl p-4 font-body">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-2">
            <Link href="/gallery">
              <Button variant="ghost" size="icon"><ArrowLeft/></Button>
            </Link>
            <h1 className="text-xl sm:text-2xl uppercase">{t('store')}</h1>
        </div>
        <Button variant="ghost" size="icon" onClick={toggleLanguage} title={t('toggleLanguage')}><Languages /></Button>
      </div>

      {!isPro && !isLoading && (
        <Alert className="mb-8 border-3">
            <AlertTitle>{t('proFeature')}</AlertTitle>
            <AlertDescription>
                <p>{t('proFeatureStoreDesc')}</p>
                <Link href="/profile" className="mt-4 inline-block">
                    <Button variant="outline">{t('goToProfile')}</Button>
                </Link>
            </AlertDescription>
        </Alert>
      )}

      {renderStoreContent()}

    </div>
  );
}
