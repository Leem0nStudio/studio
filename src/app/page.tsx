
'use client';

import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { GalleryHorizontal, PlusCircle, User, ShieldCheck, ShieldAlert, Languages } from "lucide-react";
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

const CONTENT_MODE_KEY = 'content_mode';

export default function DashboardPage() {
  const [showModal, setShowModal] = useState(false);
  const { t, setLanguage, currentLanguage } = useI18n();

  useEffect(() => {
    const mode = localStorage.getItem(CONTENT_MODE_KEY);
    if (!mode) {
      setShowModal(true);
    }
  }, []);

  const handleModeSelect = (mode: 'sfw' | 'nsfw') => {
    localStorage.setItem(CONTENT_MODE_KEY, mode);
    setShowModal(false);
  };
  
  const toggleLanguage = () => {
    setLanguage(currentLanguage === 'en' ? 'es' : 'en');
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

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Link href="/creator" passHref legacyBehavior>
            <Card as="a" className="hover:border-primary hover:bg-primary/5 transition-all h-full">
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
          
          <Link href="/gallery" passHref legacyBehavior>
            <Card as="a" className="hover:border-primary hover:bg-primary/5 transition-all h-full">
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

          <Link href="/profile" passHref legacyBehavior>
            <Card as="a" className="hover:border-primary hover:bg-primary/5 transition-all h-full">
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
      </div>
    </main>
  );
}
