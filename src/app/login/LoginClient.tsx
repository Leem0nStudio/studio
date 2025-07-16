
'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth, isFirebaseConfigured } from '@/lib/firebase';
import { useI18n } from '@/lib/i18n';
import { LogIn, AlertTriangle, Loader } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { useEffect } from 'react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export default function LoginClient() {
  const { t } = useI18n();
  const { user, signInWithGoogle, loading: authLoading } = useAuth();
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
      // The redirect will happen automatically. No need to set loading states here.
    } catch (e: any) {
        toast({
          title: t('error'),
          description: e.message,
          variant: 'destructive',
        });
    }
  };

  // The 'authLoading' prop from useAuth now represents the entire authentication process,
  // including the time after being redirected back from Google. We'll use it to show a loading state.
  if (authLoading || user) {
    return (
        <div className="min-h-screen w-full flex items-center justify-center bg-background p-8">
            <div className="flex flex-col items-center gap-4">
              <Loader className="h-8 w-8 animate-spin" />
              <p>{t('loading')}...</p>
            </div>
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
        <CardContent className="space-y-4">
          {!isFirebaseConfigured && (
              <Alert variant="destructive">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertTitle>Error</AlertTitle>
                  <AlertDescription>
                      Firebase is not configured. Please add your credentials to the environment variables.
                  </AlertDescription>
              </Alert>
          )}
          <Button onClick={handleSignIn} className="w-full" disabled={authLoading || !isFirebaseConfigured}>
            {authLoading ? (
              <Loader className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <LogIn className="mr-2 h-4 w-4" />
            )}
            {t('signInWithGoogle')}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
