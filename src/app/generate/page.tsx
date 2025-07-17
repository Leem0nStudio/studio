
import { Suspense } from 'react';
import GenerateClient from './GenerateClient';

// Server component for the dedicated Generation page.
// It wraps the client component in Suspense to handle dynamic rendering.
export default function GeneratePage() {
    return (
        <main className="bg-background text-foreground min-h-screen">
            <Suspense>
                <GenerateClient />
            </Suspense>
        </main>
    );
}
