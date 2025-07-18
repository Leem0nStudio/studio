
import { Suspense } from 'react';
import CharacterDetailClient from './CharacterDetailClient';

// This is the page component (Server Component).
// Its sole responsibility is to receive the route parameters (characterId)
// and pass it to the client component for rendering. The client component
// will handle fetching the data.
export default async function CharacterDetailPage({ params }: { params: { characterId: string } }) {
    const { characterId } = params;

    return (
        <main className="bg-background text-foreground min-h-screen">
            <Suspense>
                <CharacterDetailClient characterId={characterId} />
            </Suspense>
        </main>
    )
}
