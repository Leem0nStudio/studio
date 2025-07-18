import { Suspense } from 'react';
import CharacterDetailClient from './CharacterDetailClient';
import { Skeleton } from '@/components/ui/skeleton';
import { admin } from '@/lib/firebase-admin';
import type { Preset } from '@/lib/types';
import { doc, getDoc } from 'firebase/firestore';


// Este es el componente de página (Server Component).
// Su única responsabilidad es recibir los parámetros de la ruta,
// obtener los datos del personaje desde el servidor y pasarlos
// al componente de cliente para su renderización.
export default async function CharacterDetailPage({ params }: { params: { characterId: string } }) {
    const { characterId } = params;

    let character: Preset | null = null;
    let error: string | null = null;

    try {
        const db = admin.firestore();
        if (db) {
            const charDoc = await db.collection('presets').doc(characterId).get();
            if (charDoc.exists) {
                character = { id: charDoc.id, ...charDoc.data() } as Preset;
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

    // Un esqueleto de carga para usar con Suspense.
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
