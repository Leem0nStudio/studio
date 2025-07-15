

'use client';

import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { GalleryHorizontal, PlusCircle, User, ShieldCheck, ShieldAlert, Languages, LogIn } from "lucide-react";
import Link from "next/link";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useI18n } from '@/lib/i18n.tsx';
import { useAuth, isFirebaseConfigured } from '@/lib/firebase';
import { useUserData } from '@/hooks/useUserData';

export default function DashboardPage() {
  const { t, setLanguage, currentLanguage } = useI18n();
  const { user, loading, signInWithGoogle } = useAuth();
  const { userData, updateUserData, loading: userDataLoading } = useUserData();
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    if (!loading && !userDataLoading && user && !userData?.contentMode) {
      setShowModal(true);
    }
  }, [user, loading, userData, userDataLoading]);

  const handleModeSelect = (mode: 'sfw' | 'nsfw') => {
    updateUserData({ contentMode: mode });
    setShowModal(false);
  };
  
  const toggleLanguage = () => {
    const newLang = currentLanguage === 'en' ? 'es' : 'en';
    setLanguage(newLang);
    if (user) {
        updateUserData({ language: newLang });
    }
  }

  return (
    <main className="bg-background text-foreground min-h-screen flex items-center justify-center p-4 font-body">
       <div className="absolute top-4 right-4">
          <Button variant="ghost" size="icon" onClick={toggleLanguage} title={t('toggleLanguage')}>
            <Languages />
          </Button>
      </div>
      <AlertDialog open={showModal}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <ShieldAlert className="h-6 w-6 text-primary" />
              {t('welcomeTitle')}
            </AlertDialogTitle>
            <AlertDialogDescription className="pt-4" dangerouslySetInnerHTML={{ __html: t('welcomeDescription') }} />
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col sm:flex-col sm:space-x-0 gap-2">
            <Button onClick={() => handleModeSelect('nsfw')} variant="destructive">
              <ShieldAlert className="mr-2 h-4 w-4" />
              {t('nsfwMode')}
            </Button>
            <Button onClick={() => handleModeSelect('sfw')}>
              <ShieldCheck className="mr-2 h-4 w-4" />
              {t('sfwMode')}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <div className="container mx-auto max-w-4xl text-center">
        <h1 className="text-3xl uppercase mb-2">Character Engine</h1>
        <p className="text-muted-foreground mb-8">
          {t('appSubtitle')}
        </p>
        
        {!user && !loading && (
          <div className="flex justify-center">
            <Card className="max-w-sm">
                <CardHeader>
                    <CardTitle>{t('signInPrompt')}</CardTitle>
                    <CardDescription>{t('signInPromptDesc')}</CardDescription>
                </CardHeader>
                <CardContent>
                    <Button onClick={signInWithGoogle} className="w-full" disabled={!isFirebaseConfigured}>
                        <LogIn className="mr-2 h-4 w-4" /> {t('signInWithGoogle')}
                    </Button>
                </CardContent>
            </Card>
          </div>
        )}

        {user && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Link href="/creator">
              <Card className="hover:border-primary hover:bg-primary/5 transition-all h-full">
                <CardHeader>
                  <PlusCircle className="h-10 w-10 mx-auto mb-4 text-primary" />
                  <CardTitle>{t('createCharacter')}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription>
                    {t('createCharacterDescription')}
                  </CardDescription>
                </CardContent>
              </Card>
            </Link>
            
            <Link href="/gallery">
              <Card className="hover:border-primary hover:bg-primary/5 transition-all h-full">
                <CardHeader>
                  <GalleryHorizontal className="h-10 w-10 mx-auto mb-4 text-primary" />
                  <CardTitle>{t('characterGallery')}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription>
                    {t('characterGalleryDescription')}
                  </CardDescription>
                </CardContent>
              </Card>
            </Link>

            <Link href="/profile">
              <Card className="hover:border-primary hover:bg-primary/5 transition-all h-full">
                <CardHeader>
                  <User className="h-10 w-10 mx-auto mb-4 text-primary" />
                  <CardTitle>{t('profile')}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription>
                    {t('profileDescription')}
                  </CardDescription>
                </CardContent>
              </Card>
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}
