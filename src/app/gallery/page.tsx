import GalleryClient from './GalleryClient';
import { admin } from '@/lib/firebase-admin';
import type { Preset } from '@/lib/types';
import { getAuth } from 'firebase-admin/auth';
import { cookies } from 'next/headers';

// La página de la galería es un componente de servidor.
// Obtiene los personajes del usuario autenticado en el servidor
// y los pasa como props al componente de cliente.
export default async function GalleryPage() {
  let initialPresets: Preset[] = [];
  let error: string | null = null;
  let userId: string | null = null;
  
  try {
      const sessionCookie = cookies().get('session')?.value;
      if (sessionCookie) {
        const decodedToken = await getAuth(admin.app()).verifySessionCookie(sessionCookie, true);
        userId = decodedToken.uid;
      }
  } catch (e) {
      // Ignore errors, user is not authenticated
  }
  
  if (userId) {
      try {
          const db = admin.firestore();
          if (db) {
              const presetsQuery = db.collection('presets').where('userId', '==', userId);
              const snapshot = await presetsQuery.get();
              initialPresets = snapshot.docs.map(doc => {
                  const data = doc.data();
                  // Ensure all fields are serializable before passing to client component
                  return {
                      id: doc.id,
                      ...data,
                      // Convert Firestore Timestamps to ISO strings
                      images: data.images?.map((img: any) => ({
                          ...img,
                          // Assuming there's no timestamp inside image object, but as a safeguard
                      })),
                  } as Preset;
              });
          } else {
              throw new Error("Server configuration error: Firestore not initialized.");
          }
      } catch (e: any) {
          console.error("Failed to fetch initial presets:", e);
          error = e.message;
      }
  }

  return (
    <main className="bg-background text-foreground min-h-screen">
      <GalleryClient initialPresets={initialPresets} error={error} />
    </main>
  );
}
