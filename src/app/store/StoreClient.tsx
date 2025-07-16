
'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, CheckCircle2, Languages, Loader, ShoppingCart } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { useDataPacks } from '@/hooks/useDataPacks';
import { useAuth, isFirebaseConfigured } from '@/lib/firebase';
import { useProStatus } from '@/hooks/useProStatus';
import { useToast } from '@/hooks/use-toast';
import { officialStorePacks } from '@/lib/store-packs';
import type { DataPack } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export default function StoreClient() {
  const { t, setLanguage, currentLanguage } = useI18n();
  const { dataPacks: userPacks, addDataPack, loading: packsLoading } = useDataPacks();
  const { isPro, loading: proStatusLoading } = useProStatus();
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const [acquiringPackId, setAcquiringPackId] = useState<string | null>(null);

  const ownedPackNames = useMemo(() => new Set(userPacks.map(p => p.name)), [userPacks]);

  const handleAcquirePack = async (pack: Omit<DataPack, 'id'>) => {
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
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-10 w-full" />
              </CardContent>
              <CardFooter>
                <Skeleton className="h-10 w-full" />
              </CardFooter>
            </Card>
          ))}
        </div>
      );
    }
    
    if (!isFirebaseConfigured || !user) {
        return (
             <Alert variant="destructive">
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
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {officialStorePacks.map((pack) => {
          const isOwned = ownedPackNames.has(pack.name);
          const isAcquiring = acquiringPackId === pack.name;

          return (
            <Card key={pack.name} className="flex flex-col">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="!text-base">{t(pack.name, { _default: pack.name })}</CardTitle>
                    <CardDescription>{t(`${pack.name}_desc`, { _default: 'A collection of premium options.'})}</CardDescription>
                  </div>
                   <Badge variant="premium">{t('premium')}</Badge>
                </div>
              </CardHeader>
              <CardContent className="flex-grow">
                {/* We can add more details like item previews here in the future */}
                <p className="text-xs text-muted-foreground">{t('containsNewOptions')}</p>
              </CardContent>
              <CardFooter>
                <Button
                  className="w-full"
                  disabled={isOwned || !isPro || isAcquiring}
                  onClick={() => handleAcquirePack(pack)}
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
              </CardFooter>
            </Card>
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
            <h1 className="text-2xl uppercase">{t('store')}</h1>
        </div>
        <Button variant="ghost" size="icon" onClick={toggleLanguage} title={t('toggleLanguage')}><Languages /></Button>
      </div>

      {!isPro && !isLoading && (
        <Alert className="mb-8">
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
