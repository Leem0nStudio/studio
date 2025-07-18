
import GalleryClient from './GalleryClient';
import { Suspense } from 'react';
import { admin } from '@/lib/firebase-admin';
import { cookies } from 'next/headers';
import { getAuth } from 'firebase-admin/auth';
import type { Preset } from '@/lib/types';


// The gallery page is a server component.
// It fetches the user's presets on the server and passes them to the client component.
export default async function GalleryPage() {
  let presets: Preset[] | null = null;
  let error: string | null = null;
  
  try {
    const sessionCookie = cookies().get('session')?.value;
    if (sessionCookie) {
        const decodedClaims = await getAuth(admin.app()).verifySessionCookie(sessionCookie, true);
        const userId = decodedClaims.uid;
        
        const db = admin.firestore();
        if (db) {
            const presetsQuery = db.collection('presets').where('userId', '==', userId);
            const snapshot = await presetsQuery.get();
            presets = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Preset));
        } else {
             throw new Error("Server configuration error: Firestore not initialized.");
        }
    } else {
      // This case handles users who are not logged in.
      // The client component will redirect them to the login page.
      presets = [];
    }
  } catch(e: any) {
    console.error("Failed to fetch presets:", e);
    // If a cookie is invalid, it will throw. We treat this as not logged in.
    if (e.code === 'auth/session-cookie-revoked' || e.code === 'auth/invalid-session-cookie') {
        presets = [];
    } else {
        error = e.message;
    }
  }

  return (
    <main className="bg-background text-foreground min-h-screen">
      <Suspense fallback={<div>Loading...</div>}>
         <GalleryClient initialPresets={presets} error={error} />
      </Suspense>
    </main>
  );
}
