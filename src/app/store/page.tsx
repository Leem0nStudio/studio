
import { Suspense } from 'react';
import StoreClient from './StoreClient';

// Server component for the Store page.
// It wraps the client component in Suspense to handle dynamic rendering.
export default function StorePage() {
    return (
        <main className="bg-background text-foreground min-h-screen">
            <Suspense>
                <StoreClient />
            </Suspense>
        </main>
    );
}
