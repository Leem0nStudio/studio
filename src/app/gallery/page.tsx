
import GalleryClient from './GalleryClient';
import { Suspense } from 'react';

export default function GalleryPage() {
  
  return (
    <main className="bg-background text-foreground min-h-screen">
      <Suspense fallback={<div>Loading...</div>}>
         <GalleryClient />
      </Suspense>
    </main>
  );
}
