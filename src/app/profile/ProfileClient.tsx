
'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { ArrowLeft, Upload, Trash2, Save, Wand2, Loader, Languages, Eye, EyeOff, LogOut } from 'lucide-react';
import type { DataPack } from '@/lib/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { formatYaml } from '@/ai/flows/format-yaml-flow';
import { useI18n } from '@/lib/i18n.tsx';
import { useDataPacks } from '@/hooks/useDataPacks';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth, isFirebaseConfigured } from '@/lib/firebase';
import { useUserData } from '@/hooks/useUserData';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useApiKey } from '@/hooks/useApiKey';


export default function ProfileClient() {
  const { t, setLanguage, currentLanguage } = useI18n();
  const { toast } = useToast();
  const { dataPacks, loading, error, addDataPack, deleteDataPack } = useDataPacks();
  const { user, signOut } = useAuth();
  const { userData, updateUserData } = useUserData();
  const { apiKey, setApiKey, deleteApiKey, isLoaded: isApiKeyLoaded } = useApiKey();
  
  const [newPackContent, setNewPackContent] = useState('');
  const [newPackName, setNewPackName] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isFormatting, setIsFormatting] = useState(false);
  const [showApiKey, setShowApiKey] = useState(false);
  const [tempApiKey, setTempApiKey] = useState('');
  
  useEffect(() => {
    if (apiKey) {
      setTempApiKey(apiKey);
    } else {
      setTempApiKey('');
    }
  }, [apiKey]);


  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleFileImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      setNewPackContent(text);
      setNewPackName(file.name.replace(/\.(yaml|txt)$/i, ''));
      toast({ title: t('toastFileLoaded'), description: t('toastFileLoadedDesc') });
    };
    reader.onerror = () => {
        toast({ title: t('error'), description: t('toastFileReadError'), variant: 'destructive' });
    }
    reader.readAsText(file);
    event.target.value = '';
  };
  
  const handleSaveDataPack = () => {
    if (!newPackName.trim() || !newPackContent.trim()) {
      toast({ title: t('error'), description: t('toastPackNameContentError'), variant: 'destructive'});
      return;
    }
    if (dataPacks.some(p => p.name === newPackName.trim())) {
      toast({ title: t('error'), description: t('toastPackExistsError'), variant: 'destructive'});
      return;
    }

    const newPack: DataPack = {
      name: newPackName.trim(),
      yamlContent: newPackContent,
    };
    addDataPack(newPack).then(() => {
        setNewPackName('');
        setNewPackContent('');
        toast({ title: t('success'), description: t('toastPackSavedSuccess', { name: newPack.name })});
    });
  };

  const handleDeleteDataPack = (id: string) => {
    deleteDataPack(id).then(() => {
        toast({ title: t('toastDeleted'), description: t('toastPackDeletedSuccess')});
    });
  }
  
  const handleFormatYaml = async () => {
    if (!newPackContent.trim()) {
      toast({ title: t('toastNothingToFormat'), description: t('toastNothingToFormatDesc'), variant: 'destructive'});
      return;
    }

    if (!apiKey) {
      toast({ title: t('error'), description: t('toastApiKeyMissing'), variant: 'destructive'});
      return;
    }

    setIsFormatting(true);
    try {
      const result = await formatYaml({ text: newPackContent });
      setNewPackContent(result.formattedYaml);
      toast({ title: t('toastContentFormatted'), description: t('toastContentFormattedDesc') });
    } catch (error) {
      console.error('Failed to format YAML:', error);
      toast({ title: t('error'), description: t('toastFormatError'), variant: 'destructive'});
    } finally {
      setIsFormatting(false);
    }
  };

  const handleSaveApiKey = () => {
    setApiKey(tempApiKey);
    toast({ title: t('toastApiKeySaved'), description: t('toastApiKeySavedDesc') });
  };

  const handleDeleteApiKey = () => {
    deleteApiKey();
    setTempApiKey('');
    toast({ title: t('toastApiKeyDeleted'), description: t('toastApiKeyDeletedDesc') });
  };
  
  const handleLanguageChange = () => {
    const newLang = currentLanguage === 'en' ? 'es' : 'en';
    setLanguage(newLang);
    if(isFirebaseConfigured && userData) {
        updateUserData({ language: newLang });
    }
  }

  const renderDataPacks = () => {
    if (loading) {
      return (
        <div className="space-y-2">
            {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
        </div>
      );
    }
    
    if(error){
        return <p className="text-sm text-destructive text-center py-8">{t('errorLoading', { entity: t('dataPacks') })}: {error.message}</p>
    }
    
    if (dataPacks.length > 0) {
      return dataPacks.map(pack => (
        <div key={pack.id} className="flex items-center justify-between p-2 border-2 border-border/50 rounded bg-card">
           <span className="text-sm font-semibold truncate pr-2">{pack.name}</span>
           <div className="flex items-center gap-1">
             <Dialog>
              <DialogTrigger asChild>
                <Button variant="ghost" size="sm">{t('view')}</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{t('viewing', { name: pack.name })}</DialogTitle>
                </DialogHeader>
                <Textarea readOnly value={pack.yamlContent} rows={15} className="!text-xs font-mono"/>
              </DialogContent>
             </Dialog>
             <Button variant="destructive" size="icon" className="h-8 w-8" onClick={() => handleDeleteDataPack(pack.id!)}>
               <Trash2 className="h-4 w-4"/>
             </Button>
          </div>
        </div>
      ));
    }
    
    return <p className="text-sm text-muted-foreground text-center py-8">{t('noDataPacks')}</p>;
  };

  return (
    <div className="container mx-auto max-w-6xl p-4 font-body">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center">
            <Link href="/gallery">
              <Button variant="ghost" size="icon" className="mr-2">
                <ArrowLeft />
              </Button>
            </Link>
            <h1 className="text-2xl uppercase">{t('profile')}</h1>
        </div>
        <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={handleLanguageChange} title={t('toggleLanguage')}><Languages /></Button>
            {isFirebaseConfigured && user && <Button variant="outline" size="sm" onClick={signOut}><LogOut className="h-4 w-4 mr-2"/> {t('signOut')}</Button>}
        </div>
      </div>
      
      {isFirebaseConfigured && user && (
         <div className="flex items-center gap-4 p-4 mb-8 border-2 bg-card">
            <Avatar className="h-16 w-16">
                <AvatarImage src={user.photoURL || undefined} alt={user.displayName || 'User'} />
                <AvatarFallback>{user.displayName?.charAt(0) || 'U'}</AvatarFallback>
            </Avatar>
            <div>
                <h2 className="text-lg uppercase">{user.displayName}</h2>
                <p className="text-sm text-muted-foreground">{user.email}</p>
            </div>
        </div>
      )}


      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-8">
             <Card>
              <CardHeader>
                <CardTitle>{t('apiKeyManagement')}</CardTitle>
                <CardDescription>
                  {t(isFirebaseConfigured ? 'apiKeyManagementDesc' : 'apiKeyManagementDescLocal')}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <div className="relative flex-grow">
                      <Input
                        type={showApiKey ? 'text' : 'password'}
                        value={tempApiKey}
                        onChange={(e) => setTempApiKey(e.target.value)}
                        placeholder={t('apiKeyPlaceholder')}
                        className="pr-10"
                        disabled={!isApiKeyLoaded}
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8"
                        onClick={() => setShowApiKey(!showApiKey)}
                      >
                        {showApiKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="flex gap-2">
                <Button onClick={handleSaveApiKey} className="flex-1" disabled={!isApiKeyLoaded}>
                  <Save className="mr-2 h-4 w-4"/>
                  {t('saveKey')}
                </Button>
                <Button onClick={handleDeleteApiKey} variant="destructive" className="flex-1" disabled={!isApiKeyLoaded || !tempApiKey}>
                  <Trash2 className="mr-2 h-4 w-4"/>
                  {t('deleteKey')}
                </Button>
              </CardFooter>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>{t('existingDataPacks')}</CardTitle>
                <CardDescription>
                  {t('existingDataPacksDesc')}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2 max-h-[60vh] overflow-y-auto">
                 {renderDataPacks()}
              </CardContent>
            </Card>
        </div>


        <Card className="md:col-span-1">
          <CardHeader>
            <CardTitle>{t('createNewDataPack')}</CardTitle>
            <CardDescription>
              {t('createNewDataPackDesc')}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button onClick={triggerFileSelect} variant="outline" className="w-full">
              <Upload className="mr-2 h-4 w-4" />
              {t('importFromFile')}
            </Button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileImport}
              className="hidden"
              accept=".yaml,.txt"
            />
            <Input 
              placeholder={t('packNamePlaceholder')}
              value={newPackName}
              onChange={e => setNewPackName(e.target.value)}
            />
             <div className="relative">
              <Textarea
                value={newPackContent}
                onChange={(e) => setNewPackContent(e.target.value)}
                rows={15}
                className="!text-xs font-mono bg-background p-4 pr-24"
                placeholder={t('packContentPlaceholder')}
              />
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleFormatYaml} 
                disabled={isFormatting || !newPackContent || !apiKey}
                className="absolute top-2 right-2"
              >
                {isFormatting ? <Loader className="animate-spin h-4 w-4" /> : <Wand2 className="h-4 w-4 mr-1"/>}
                {isFormatting ? '' : t('format')}
              </Button>
            </div>
          </CardContent>
          <CardFooter>
             <Button onClick={handleSaveDataPack} disabled={!newPackContent || !newPackName} className="w-full">
              <Save className="mr-2 h-4 w-4" />
              {t('saveNewDataPack')}
            </Button>
          </CardFooter>
        </Card>

      </div>
    </div>
  );
}
