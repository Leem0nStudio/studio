import { Suspense } from 'react';
import CharacterDetailClient from './CharacterDetailClient';
import { Skeleton } from '@/components/ui/skeleton';

// Este es el componente de página (Server Component).
// Su única responsabilidad es recibir los parámetros de la ruta
// y renderizar el componente de cliente, pasándole el ID del personaje.
export default async function CharacterDetailPage({ params }: { params: { characterId: string } }) {
    const { characterId } = params;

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
                <CharacterDetailClient characterId={characterId} />
            </Suspense>
        </main>
    )
}
