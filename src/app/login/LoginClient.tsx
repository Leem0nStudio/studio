
'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth, isFirebaseConfigured } from '@/lib/firebase';
import { useI18n } from '@/app/i18n';
import { LogIn, AlertTriangle, Loader } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { useEffect, useState } from 'react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import Link from 'next/link';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function LoginClient() {
  const { t } = useI18n();
  const { user, signInWithGoogle, signInWithEmail, loading: authLoading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      router.replace('/gallery');
    }
  }, [user, router]);

  const handleGoogleSignIn = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      await signInWithGoogle();
      // On success, the onAuthStateChanged listener in AuthProvider will handle the redirect.
    } catch (e: any) {
        // If the user closes the popup, the error is caught here.
        toast({
          title: t('error'),
          description: e.message,
          variant: 'destructive',
        });
        setIsSubmitting(false); // Reset the button state
    }
  };
  
  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
        await signInWithEmail(email, password);
        // On success, useEffect will redirect
    } catch (e: any) {
        toast({
            title: t('error'),
            description: e.message,
            variant: 'destructive',
        })
        setIsSubmitting(false);
    }
  }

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
      <Card className="w-full max-w-sm border-3">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">{t('signIn')}</CardTitle>
          <CardDescription>{t('signInPromptDesc')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!isFirebaseConfigured && (
              <Alert variant="destructive" className="border-3">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertTitle>{t('error')}</AlertTitle>
                  <AlertDescription>
                      Firebase is not configured. Please add your credentials to the environment variables.
                  </AlertDescription>
              </Alert>
          )}
          <form onSubmit={handleEmailSignIn} className="space-y-4">
            <div className="space-y-2">
                <Label htmlFor="email">{t('email')}</Label>
                <Input id="email" type="email" placeholder="m@example.com" required value={email} onChange={(e) => setEmail(e.target.value)} disabled={isSubmitting} />
            </div>
             <div className="space-y-2">
                <Label htmlFor="password">{t('password')}</Label>
                <Input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} disabled={isSubmitting} />
            </div>
            <Button type="submit" className="w-full" disabled={isSubmitting || !isFirebaseConfigured}>
              {isSubmitting ? <Loader className="mr-2 h-4 w-4 animate-spin" /> : <LogIn className="mr-2 h-4 w-4" />}
              {t('signIn')}
            </Button>
          </form>

            <div className="relative">
                <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-background px-2 text-muted-foreground">{t('orContinueWith')}</span>
                </div>
            </div>

          <Button onClick={handleGoogleSignIn} className="w-full" variant="outline" disabled={isSubmitting || !isFirebaseConfigured}>
              {isSubmitting ? <Loader className="mr-2 h-4 w-4 animate-spin" /> : <svg className="mr-2 h-4 w-4" aria-hidden="true" focusable="false" data-prefix="fab" data-icon="google" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 488 512"><path fill="currentColor" d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 126 21.5 173.5 58.1l-63.6 63.6C325.5 94.6 289.3 80 248 80c-81.6 0-148.2 66.6-148.2 148.2s66.6 148.2 148.2 148.2c97.9 0 130.8-72.2 135.3-109.3H248v-85.3h236.1c2.3 12.7 3.9 24.9 3.9 41.4z"></path></svg>}
              {t('signInWithGoogle')}
          </Button>
        </CardContent>
        <CardFooter className="flex justify-center text-sm">
            <p className="text-muted-foreground">
                {t('noAccountPrompt')}{' '}
                <Link href="/register" className="underline hover:text-primary">
                    {t('signUp')}
                </Link>
            </p>
        </CardFooter>
      </Card>
    </div>
  );
}
