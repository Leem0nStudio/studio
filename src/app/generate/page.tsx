
import { Suspense } from 'react';
import GenerateClient from './GenerateClient';
import { Skeleton } from '@/components/ui/skeleton';

// Server component for the dedicated Generation page.
// It wraps the client component in Suspense to handle dynamic rendering.
export default function GeneratePage() {
    
    const LoadingSkeleton = () => (
        <div className="container mx-auto max-w-7xl p-4">
            <Skeleton className="h-12 w-1/3 mb-4" />
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1 space-y-4">
                    <Skeleton className="h-28 w-full" />
                    <Skeleton className="h-64 w-full" />
                    <Skeleton className="h-12 w-full" />
                </div>
                <div className="lg:col-span-2 space-y-8">
                    <Skeleton className="h-48 w-full" />
                    <Skeleton className="h-48 w-full" />
                    <Skeleton className="h-64 w-full" />
                </div>
            </div>
        </div>
    );

    return (
        <main className="bg-background text-foreground min-h-screen">
            <Suspense fallback={<LoadingSkeleton />}>
                <GenerateClient />
            </Suspense>
        </main>
    );
}
