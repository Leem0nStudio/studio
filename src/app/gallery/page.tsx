import GalleryClient from './GalleryClient';
import { Suspense } from 'react';

// The gallery page is a server component.
// It wraps the client component, which is now responsible for its own data fetching.
export default function GalleryPage() {
  
  return (
    <main className="bg-background text-foreground min-h-screen">
      <Suspense fallback={<div>Loading...</div>}>
         <GalleryClient />
      </Suspense>
    </main>
  );
}
