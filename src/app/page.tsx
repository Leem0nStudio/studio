
import FeedClient from './FeedClient';
import type { Preset } from '@/lib/types';

// This is now a simple Server Component that passes control to the client component.
// The client component will be responsible for fetching its own data.
export default async function HomePage() {
  const initialPresets: Preset[] = [];

  return (
    <main className="bg-background text-foreground min-h-screen">
      <FeedClient initialPresets={initialPresets} />
    </main>
  );
}
