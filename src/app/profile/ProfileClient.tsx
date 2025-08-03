
'use client';

import { useState, useRef, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Trash2, Save, Languages, Eye, EyeOff, LogOut, Award, UserCheck, PlusCircle } from 'lucide-react';
import type { DataPack, Preset } from '@/lib/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
  DialogFooter,
  DialogDescription
} from "@/components/ui/dialog"
import { useI18n } from '@/app/i18n';
import { useDataPacks } from '@/hooks/useDataPacks';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth, isFirebaseConfigured } from '@/lib/firebase';
import { useUserData } from '@/hooks/useUserData';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useApiKey } from '@/hooks/useApiKey';
import { useProStatus } from '@/hooks/useProStatus';
import { Badge } from '@/components/ui/badge';
import { useCharacterPresets } from '@/hooks/useCharacterPresets';


const CollectionItem = ({ collectionName, characterCount, onDelete, t }: {
  collectionName: string;
  characterCount: number;
  onDelete: (name: string) => void;
  t: (key: string, options?: any) => string;
}) => (
  <div className="flex items-center justify-between p-3 border-3 border-border/50 rounded bg-card gap-2">
    <div className="flex items-center gap-3 flex-1 min-w-0">
      <span className="text-sm font-semibold truncate">{collectionName}</span>
      <Badge variant="secondary">{characterCount} {t('characters')}</Badge>
    </div>
    <div className="shrink-0">
      <Dialog>
        <DialogTrigger asChild>
          <Button variant="destructive" size="icon" className="h-8 w-8">
            <Trash2 className="h-4 w-4" />
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('areYouSure', { _default: 'Are you sure?' })}</DialogTitle>
            <DialogDescription>{t('areYouSureDescCollection', { name: collectionName, _default: `This will remove the collection "${collectionName}" from all associated characters. The characters themselves will not be deleted.` })}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild><Button variant="outline">{t('cancel', { _default: 'Cancel' })}</Button></DialogClose>
            <DialogClose asChild><Button variant="destructive" onClick={() => onDelete(collectionName)}>{t('delete', { _default: 'Delete' })}</Button></DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  </div>
);

const DataPackItem = ({ pack, onDelete, t }: {
  pack: DataPack;
  onDelete: (id: string) => void;
  t: (key: string, options?: any) => string;
}) => (
  <div key={pack.id} className="flex items-center justify-between p-2 border-3 border-border/50 rounded bg-card gap-2">
    <div className="flex items-center gap-2 flex-1 min-w-0">
      <span className="text-sm font-semibold truncate">{pack.name}</span>
      {pack.type === 'premium' && (
        <Badge variant="premium">
          <Award className="h-3 w-3 mr-1" />
          Premium
        </Badge>
      )}
    </div>
    <div className="flex items-center gap-1 shrink-0">
      <Dialog>
        <DialogTrigger asChild>
          <Button variant="ghost" size="sm">{t('view')}</Button>
        </DialogTrigger>
        <DialogContent className="max-w-[90vw] md:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{t('viewing', { name: pack.name })}</DialogTitle>
          </DialogHeader>
          <Textarea readOnly value={pack.yamlContent} rows={15} className="!text-xs font-mono" />
        </DialogContent>
      </Dialog>
      <Dialog>
        <DialogTrigger asChild>
          <Button variant="destructive" size="icon" className="h-8 w-8">
            <Trash2 className="h-4 w-4" />
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('areYouSure', { _default: 'Are you sure?' })}</DialogTitle>
            <DialogDescription>This will permanently delete the data pack &quot;{pack.name}&quot;. This action cannot be undone.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild><Button variant="outline">{t('cancel', { _default: 'Cancel' })}</Button></DialogClose>
            <DialogClose asChild><Button variant="destructive" onClick={() => onDelete(pack.id!)}>{t('delete', { _default: 'Delete' })}</Button></DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  </div>
);


export default function ProfileClient() {
  const { t, setLanguage, currentLanguage } = useI18n();
  const { toast } = useToast();
  const { dataPacks, loading: dataPacksLoading, error, deleteDataPack } = useDataPacks();
  const { user, signOut, loading: authLoading } = useAuth();
  const { userData, updateUserData, loading: userDataLoading } = useUserData();
  const { apiKey, setApiKey, deleteApiKey, isLoaded: isApiKeyLoaded } = useApiKey();
  const { isPro, loading: proStatusLoading } = useProStatus();
  const { presets, updatePreset, loading: presetsLoading } = useCharacterPresets();
  const router = useRouter();
  
  const [showGoogleApiKey, setShowGoogleApiKey] = useState(false);
  const [tempGoogleApiKey, setTempGoogleApiKey] = useState('');
  
  const [showCivitaiApiKey, setShowCivitaiApiKey] = useState(false);
  const [tempCivitaiApiKey, setTempCivitaiApiKey] = useState('');

  useEffect(() => {
    if (!authLoading && !user && isFirebaseConfigured) {
      router.replace('/login');
    }
  }, [user, authLoading, router]);
  
  useEffect(() => {
    if (apiKey) {
      setTempGoogleApiKey(apiKey);
    } else {
      setTempGoogleApiKey('');
    }
  }, [apiKey]);
  
  useEffect(() => {
    if (userData?.civitaiApiKey) {
      setTempCivitaiApiKey(userData.civitaiApiKey);
    } else {
      setTempCivitaiApiKey('');
    }
  }, [userData?.civitaiApiKey]);


  const characterCollections = useMemo(() => {
    const colls = new Set(presets.map(p => p.collection).filter(Boolean));
    return Array.from(colls as Set<string>);
  }, [presets]);


  const handleDeleteDataPack = (id: string) => {
    deleteDataPack(id).then(() => {
        toast({ title: t('toastDeleted', { _default: 'Deleted!' }), description: t('toastPackDeletedSuccess', { _default: 'Data pack was deleted.'})});
    });
  }
  
  const handleDeleteCollection = async (collectionName: string) => {
    const presetsInCollection = presets.filter(p => p.collection === collectionName);
    try {
        await Promise.all(
            presetsInCollection.map(p => updatePreset({ ...p, collection: '' }))
        );
        toast({ title: t('toastCollectionRemoved', { _default: 'Collection Removed' }), description: t('toastCollectionRemovedDesc', { name: collectionName, _default: `The "${collectionName}" collection has been removed from all characters.` }) });
    } catch (e) {
        toast({ title: t('error', { _default: 'Error' }), description: (e as Error).message, variant: 'destructive' });
    }
  }

  const handleSaveGoogleApiKey = () => {
    setApiKey(tempGoogleApiKey);
    toast({ title: t('toastApiKeySaved', { _default: 'API Key Saved!' }), description: t('toastApiKeySavedDesc', { _default: 'Your key has been saved.' }) });
  };

  const handleDeleteGoogleApiKey = () => {
    deleteApiKey();
    setTempGoogleApiKey('');
    toast({ title: t('toastApiKeyDeleted', { _default: 'API Key Deleted!' }), description: t('toastApiKeyDeletedDesc', { _default: 'Your key has been removed.' }) });
  };
  
  const handleSaveCivitaiApiKey = () => {
    updateUserData({ civitaiApiKey: tempCivitaiApiKey });
    toast({ title: t('toastCivitaiApiKeySaved', { _default: 'Civitai API Key Saved!' }), description: t('toastApiKeySavedDesc', { _default: 'Your key has been saved.' }) });
  };

  const handleDeleteCivitaiApiKey = () => {
    updateUserData({ civitaiApiKey: '' });
    setTempCivitaiApiKey('');
    toast({ title: t('toastCivitaiApiKeyDeleted', { _default: 'Civitai API Key Deleted!' }), description: t('toastApiKeyDeletedDesc', { _default: 'Your key has been removed.' }) });
  };
  
  const handleLanguageChange = () => {
    const newLang = currentLanguage === 'en' ? 'es' : 'en';
    setLanguage(newLang);
    if(isFirebaseConfigured && userData) {
        updateUserData({ language: newLang });
    }
  }

  return (
    <div className="container mx-auto max-w-4xl p-4 font-body">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
        <div className="flex items-center">
            <Link href="/gallery">
              <Button variant="ghost" size="icon" className="mr-2">
                <ArrowLeft />
              </Button>
            </Link>
            <h1 className="text-xl sm:text-2xl uppercase">{t('profile')}</h1>
        </div>
        <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={handleLanguageChange} title={t('toggleLanguage')}><Languages /></Button>
            {isFirebaseConfigured && user && <Button variant="outline" size="sm" onClick={signOut}><LogOut className="h-4 w-4 mr-2"/> {t('signOut')}</Button>}
        </div>
      </div>
      
      {isFirebaseConfigured && user && (
         <div className="flex items-center gap-4 p-4 mb-8 border-3 bg-card">
            <Avatar className="h-16 w-16">
                {user.photoURL && <img src={user.photoURL} alt={user.displayName || 'User'} width={64} height={64} className="rounded-full" />}
                <AvatarFallback>{user.displayName?.charAt(0) || 'U'}</AvatarFallback>
            </Avatar>
            <div>
                <div className="flex items-center gap-2">
                    <h2 className="text-lg uppercase">{user.displayName}</h2>
                    {userData?.role === 'admin' && (
                        <Badge variant="premium" className="bg-blue-500">
                           <UserCheck className="h-3 w-3 mr-1" />
                            Admin
                        </Badge>
                    )}
                </div>
                <p className="text-sm text-muted-foreground">{user.email}</p>
            </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <Card className="border-3">
            <CardHeader>
              <CardTitle>{t('googleApiKeyManagement', { _default: 'Google AI API Key' })}</CardTitle>
              <CardDescription>
                {t('apiKeyManagementDesc')}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <div className="relative flex-grow">
                    <Input
                      type={showGoogleApiKey ? 'text' : 'password'}
                      value={tempGoogleApiKey}
                      onChange={(e) => setTempGoogleApiKey(e.target.value)}
                      placeholder={t('apiKeyPlaceholder')}
                      className="pr-10"
                      disabled={!isApiKeyLoaded}
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8"
                      onClick={() => setShowGoogleApiKey(!showGoogleApiKey)}
                      disabled={!isApiKeyLoaded}
                    >
                      {showGoogleApiKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex flex-col sm:flex-row gap-2">
              <Button onClick={handleSaveGoogleApiKey} className="w-full sm:flex-1" disabled={!isApiKeyLoaded}>
                <Save className="mr-2 h-4 w-4"/>
                {t('saveKey')}
              </Button>
              <Button onClick={handleDeleteGoogleApiKey} variant="destructive" className="w-full sm:flex-1" disabled={!isApiKeyLoaded || !tempGoogleApiKey}>
                <Trash2 className="mr-2 h-4 w-4"/>
                {t('deleteKey')}
              </Button>
            </CardFooter>
          </Card>
          
          <Card className="border-3">
            <CardHeader>
              <CardTitle>{t('civitaiApiKeyManagement', { _default: 'Civitai API Key' })}</CardTitle>
              <CardDescription>
                {t('civitaiApiKeyManagementDesc', { _default: 'Provide your Civitai API key to generate images.' })}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <div className="relative flex-grow">
                    <Input
                      type={showCivitaiApiKey ? 'text' : 'password'}
                      value={tempCivitaiApiKey}
                      onChange={(e) => setTempCivitaiApiKey(e.target.value)}
                      placeholder={t('civitaiApiKeyPlaceholder', { _default: 'Enter your Civitai API key' })}
                      className="pr-10"
                      disabled={userDataLoading}
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8"
                      onClick={() => setShowCivitaiApiKey(!showCivitaiApiKey)}
                      disabled={userDataLoading}
                    >
                      {showCivitaiApiKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex flex-col sm:flex-row gap-2">
              <Button onClick={handleSaveCivitaiApiKey} className="w-full sm:flex-1" disabled={userDataLoading}>
                <Save className="mr-2 h-4 w-4"/>
                {t('saveKey')}
              </Button>
              <Button onClick={handleDeleteCivitaiApiKey} variant="destructive" className="w-full sm:flex-1" disabled={userDataLoading || !tempCivitaiApiKey}>
                <Trash2 className="mr-2 h-4 w-4"/>
                {t('deleteKey')}
              </Button>
            </CardFooter>
          </Card>

          <Card className="md:col-span-2 border-3 flex flex-col">
            <CardHeader>
              <CardTitle>{t('collectionManagement', { _default: 'Collection Management' })}</CardTitle>
              <CardDescription>{t('collectionManagementDesc', { _default: 'View and manage your character collections.' })}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 max-h-[60vh] overflow-y-auto pr-1 flex-1">
              {presetsLoading ? (
                <div className="space-y-2">
                  {[...Array(2)].map((_, i) => (
                    <div key={i} className="flex items-center justify-between p-3 border-3 rounded bg-card">
                      <Skeleton className="h-5 w-40" />
                      <Skeleton className="h-8 w-8" />
                    </div>
                  ))}
                </div>
              ) : characterCollections.length > 0 ? (
                characterCollections.map(collectionName => (
                  <CollectionItem
                    key={collectionName}
                    collectionName={collectionName}
                    characterCount={presets.filter(p => p.collection === collectionName).length}
                    onDelete={handleDeleteCollection}
                    t={t}
                  />
                ))
              ) : (
                <p className="text-sm text-muted-foreground text-center py-8">{t('noCollections', { _default: 'No collections created yet.' })}</p>
              )}
            </CardContent>
          </Card>

          <Card className="md:col-span-2 border-3 flex flex-col">
            <CardHeader>
              <CardTitle>{t('existingDataPacks')}</CardTitle>
              <CardDescription>
                {t('existingDataPacksDesc')}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 max-h-[60vh] overflow-y-auto pr-1 flex-1">
              {dataPacksLoading ? (
                <div className="space-y-2">
                  {[...Array(2)].map((_, i) => (
                    <div key={i} className="flex items-center justify-between p-3 border-3 rounded bg-card">
                      <Skeleton className="h-5 w-32" />
                      <div className="flex items-center gap-2">
                        <Skeleton className="h-8 w-16" />
                        <Skeleton className="h-8 w-8" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : error ? (
                <p className="text-sm text-destructive text-center py-8">{t('errorLoading', { entity: t('dataPacks') })}: {error.message}</p>
              ) : dataPacks.length > 0 ? (
                dataPacks.map(pack => (
                  <DataPackItem key={pack.id} pack={pack} onDelete={handleDeleteDataPack} t={t} />
                ))
              ) : (
                <p className="text-sm text-muted-foreground text-center py-8">{t('noDataPacks')}</p>
              )}
            </CardContent>
            <CardFooter>
                 <Button variant="outline" className="w-full" disabled>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    {t('createNewDataPack')}
                </Button>
            </CardFooter>
          </Card>
      </div>
    </div>
  );
}
