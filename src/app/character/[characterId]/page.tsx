
import { Suspense } from 'react';
import CharacterDetailClient from './CharacterDetailClient';
import { Skeleton } from '@/components/ui/skeleton';
import { admin } from '@/lib/firebase-admin';
import type { Preset } from '@/lib/types';


// This is the page component (Server Component).
// Its sole responsibility is to receive the route parameters,
// fetch the character data from the server, and pass it
// to the client component for rendering.
export default async function CharacterDetailPage({ params }: { params: { characterId: string } }) {
    const { characterId } = params;

    let character: Preset | null = null;
    let error: string | null = null;

    try {
        const db = admin.firestore();
        if (db) {
            const charDoc = await db.collection('presets').doc(characterId).get();
            if (charDoc.exists) {
                const data = charDoc.data();
                // Ensure server timestamps are converted to serializable format
                if (data?.createdAt?.toDate) {
                    data.createdAt = data.createdAt.toDate().toISOString();
                }
                character = { id: charDoc.id, ...data } as Preset;
            } else {
                character = null;
            }
        } else {
            throw new Error("Server configuration error: Firestore not initialized.");
        }
    } catch (e: any) {
        console.error("Failed to fetch character details:", e);
        error = e.message;
    }

    // A loading skeleton to use with Suspense.
    const LoadingSkeleton = () => (
      <div className="container mx-auto max-w-4xl p-4 space-y-4">
        <Skeleton className="h-8 w-48" />
        <div className="grid md:grid-cols-2 gap-8">
            <Skeleton className="w-full aspect-square" />
            <div className="space-y-4">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-40 w-full" />
                <Skeleton className="h-10 w-full" />
            </div>
        </div>
      </div>
    );

    return (
        <main className="bg-background text-foreground min-h-screen">
            <Suspense fallback={<LoadingSkeleton />}>
                <CharacterDetailClient character={character} error={error} />
            </Suspense>
        </main>
    )
}
