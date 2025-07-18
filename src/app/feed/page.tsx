import FeedClient from './FeedClient';
import { admin } from '@/lib/firebase-admin';
import type { PublicPost } from '@/lib/types';

// This is the new home for the community feed.
// It fetches data on the server and passes it to the client component.
export default async function FeedPage() {
  let initialPosts: PublicPost[] = [];
  let fetchError: string | null = null;

  try {
    const db = admin.firestore();
    if (db) {
        const feedQuery = db.collection('public-feed').orderBy('createdAt', 'desc').limit(20);
        const snapshot = await feedQuery.get();
        initialPosts = snapshot.docs.map(doc => {
            const data = doc.data();
            // Ensure createdAt is serializable
            const post: PublicPost = { 
                id: doc.id, 
                ...data,
                createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : new Date().toISOString(),
            } as PublicPost;
            return post;
        });
    } else {
        throw new Error("Server configuration error: Firestore not initialized.");
    }
  } catch (error: any) {
      console.error("Failed to fetch initial posts:", error);
      fetchError = error.message;
  }
  
  return (
    <main className="bg-background text-foreground min-h-screen">
      <FeedClient initialPosts={initialPosts} error={fetchError} />
    </main>
  );
}
