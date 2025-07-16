
import { collection, getDocs, query, where, limit } from 'firebase/firestore';
import FeedClient from './FeedClient';
import { firestore } from '@/lib/firebase';
import type { Preset } from '@/lib/types';
import { unstable_noStore as noStore } from 'next/cache';

async function getPublicPresets() {
  // This prevents the data from being cached.
  // In a real-world app, you might want to implement more sophisticated caching.
  noStore();
  
  if (!firestore) {
    console.log("Firestore is not configured. Skipping fetch.");
    return [];
  }
  
  try {
    const presetsQuery = query(
      collection(firestore, 'presets'), 
      where('isPublic', '==', true),
      limit(20) // Let's limit the number of public presets to avoid fetching too much data
    );
    const querySnapshot = await getDocs(presetsQuery);
    const presets = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Preset));
    return presets;
  } catch (error) {
    console.error("Error fetching public presets: ", error);
    // In case of an error, return an empty array to prevent the page from crashing.
    return [];
  }
}

// This is now an async Server Component
export default async function HomePage() {
  const initialPresets = await getPublicPresets();

  return (
    <main className="bg-background text-foreground min-h-screen">
      <FeedClient initialPresets={initialPresets} />
    </main>
  );
}
