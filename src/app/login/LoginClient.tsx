
'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/lib/firebase';
import { useI18n } from '@/lib/i18n';
import { LogIn } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { useEffect } from 'react';

export default function LoginClient() {
  const { t } = useI18n();
  const { user, signInWithGoogle, loading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    if (user) {
      router.replace('/gallery');
    }
  }, [user, router]);

  const handleSignIn = async () => {
    try {
      await signInWithGoogle();
      // The useEffect will handle the redirect on successful login
    } catch (e: any) {
      toast({
        title: t('error'),
        description: e.message,
        variant: 'destructive',
      });
    }
  };

  if (loading || user) {
    return (
        <div className="min-h-screen w-full flex items-center justify-center bg-background p-8">
            <p>{t('loading')}...</p>
        </div>
    );
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">{t('signInPrompt')}</CardTitle>
          <CardDescription>{t('signInPromptDesc')}</CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={handleSignIn} className="w-full" disabled={loading}>
            <LogIn className="mr-2 h-4 w-4" />
            {t('signInWithGoogle')}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
