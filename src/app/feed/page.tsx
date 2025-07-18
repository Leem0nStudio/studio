
import FeedClient from './FeedClient';
import { Suspense } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

// This is the page component (Server Component).
// Its sole responsibility is to provide a Suspense boundary for the FeedClient,
// which will handle its own data fetching on the client side.
export default async function FeedPage() {

  const LoadingSkeleton = () => (
    <div className="container mx-auto max-w-7xl p-4">
      <header className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <Skeleton className="h-8 w-48" />
        <div className="flex items-center gap-2">
          <Skeleton className="h-10 w-10" />
          <Skeleton className="h-10 w-24" />
        </div>
      </header>
      <div className="columns-1 sm:columns-2 md:columns-3 lg:columns-4 gap-4 space-y-4">
        {[...Array(8)].map((_, i) => (
          <div key={`skeleton-${i}`} className="inline-block w-full break-inside-avoid-column">
            <Skeleton className="aspect-[3/4] w-full" />
          </div>
        ))}
      </div>
    </div>
  )

  return (
    <main className="bg-background text-foreground min-h-screen">
       <Suspense fallback={<LoadingSkeleton />}>
        <FeedClient />
      </Suspense>
    </main>
  );
}
