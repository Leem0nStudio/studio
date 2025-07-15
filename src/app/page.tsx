
'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useAuth, isFirebaseConfigured } from '@/lib/firebase';
import { Skeleton } from '@/components/ui/skeleton';

export default function HomePage() {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    // Wait until loading is complete before redirecting
    if (loading) {
      return;
    }

    // If firebase is not configured, it's a local-only instance. Redirect to gallery.
    if (!isFirebaseConfigured) {
      router.replace('/gallery');
      return;
    }

    // If firebase IS configured, check for user
    if (user) {
      // If user is logged in, redirect to their personal gallery
      router.replace('/gallery');
    } else {
      // If no user, redirect to the public feed
      router.replace('/feed');
    }
  }, [router, user, loading]);

  // Render a loading state to prevent flash of unstyled content or incorrect redirects
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background p-8">
        <div className="w-full max-w-md space-y-4">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-32 w-full" />
        </div>
    </div>
  );
}
