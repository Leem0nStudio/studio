
'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth, isFirebaseConfigured } from '@/lib/firebase';
import { useI18n } from '@/app/i18n';
import { LogIn, AlertTriangle, Loader, UserPlus } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { useEffect, useState } from 'react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import Link from 'next/link';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function RegisterClient() {
  const { t } = useI18n();
  const { user, createUser, loading: authLoading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      router.replace('/gallery');
    }
  }, [user, router]);
  
  const handleEmailSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (password !== confirmPassword) {
        toast({
            title: t('error'),
            description: t('passwordsDoNotMatch'),
            variant: 'destructive',
        });
        return;
    }
    
    setIsSubmitting(true);
    try {
        await createUser(email, password);
        // On success, the AuthProvider's onAuthStateChanged will trigger the user
        // state update, and the useEffect above will handle the redirect.
    } catch (e: any) {
        toast({
            title: t('error'),
            description: e.message,
            variant: 'destructive',
        })
        setIsSubmitting(false);
    }
  }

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
          <CardTitle className="text-2xl">{t('createAnAccount')}</CardTitle>
          <CardDescription>{t('createAnAccountDesc')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!isFirebaseConfigured && (
              <Alert variant="destructive">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertTitle>{t('error')}</AlertTitle>
                  <AlertDescription>
                      Firebase is not configured.
                  </AlertDescription>
              </Alert>
          )}
          <form onSubmit={handleEmailSignUp} className="space-y-4">
            <div className="space-y-2">
                <Label htmlFor="email">{t('email')}</Label>
                <Input id="email" type="email" placeholder="m@example.com" required value={email} onChange={(e) => setEmail(e.target.value)} disabled={isSubmitting} />
            </div>
            <div className="space-y-2">
                <Label htmlFor="password">{t('password')}</Label>
                <Input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} disabled={isSubmitting} />
            </div>
            <div className="space-y-2">
                <Label htmlFor="confirm-password">{t('confirmPassword')}</Label>
                <Input id="confirm-password" type="password" required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} disabled={isSubmitting} />
            </div>
            <Button type="submit" className="w-full" disabled={isSubmitting || !isFirebaseConfigured}>
              {isSubmitting ? <Loader className="mr-2 h-4 w-4 animate-spin" /> : <UserPlus className="mr-2 h-4 w-4" />}
              {t('signUp')}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex justify-center text-sm">
            <p className="text-muted-foreground">
                {t('alreadyHaveAccount')}{' '}
                <Link href="/login" className="underline hover:text-primary">
                    {t('signIn')}
                </Link>
            </p>
        </CardFooter>
      </Card>
    </div>
  );
}
