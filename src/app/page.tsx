
'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useAuth } from '@/lib/firebase';
import { Loader } from 'lucide-react';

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

  // Render a persistent loading state to prevent flash of unstyled content or incorrect redirects
  // This is crucial for handling redirects from Google Sign-In correctly.
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background p-8">
        <div className="flex flex-col items-center gap-4 text-center">
            <Loader className="h-8 w-8 animate-spin" />
            <p className="text-muted-foreground">{loading ? 'Authenticating...' : 'Redirecting...'}</p>
        </div>
    </div>
  );
}
