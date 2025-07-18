
import FeedClient from './FeedClient';
import { Suspense } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { admin } from '@/lib/firebase-admin';
import type { PublicPost } from '@/lib/types';

const FEED_COLLECTION = 'public-feed';

// This is the page component (Server Component).
// Its sole responsibility is to receive the route parameters,
// fetch the character data from the server, and pass it
// to the client component for rendering.
export default async function FeedPage() {

  let posts: PublicPost[] = [];
  let error: string | null = null;

  try {
      const db = admin.firestore();
      if (!db) {
          throw new Error("Server configuration error: Firestore not initialized.");
      }
      
      const feedQuery = db.collection(FEED_COLLECTION).orderBy('createdAt', 'desc').limit(20);
      const snapshot = await feedQuery.get();
      
      posts = snapshot.docs.map(doc => {
          const data = doc.data();
          // Convert Firestore Timestamp to a serializable format (ISO string)
          const post: PublicPost = { 
              id: doc.id, 
              ...data,
              createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : new Date().toISOString()
          } as PublicPost;
          return post;
      });

  } catch (e: any) {
      console.error("Server: Error fetching public feed:", e);
      error = e.message;
  }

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
        <FeedClient initialPosts={posts} error={error} />
      </Suspense>
    </main>
  );
}
