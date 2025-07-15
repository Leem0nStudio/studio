
'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useAuth } from '@/lib/firebase';
import { Skeleton } from '@/components/ui/skeleton';

export default function HomePage() {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    // Wait until loading is complete before redirecting
    if (loading) {
      return;
    }

    if (user) {
      // If user is logged in, redirect to their personal gallery
      router.replace('/gallery');
    } else {
      // If no user, redirect to the new dedicated login page
      router.replace('/login');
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
