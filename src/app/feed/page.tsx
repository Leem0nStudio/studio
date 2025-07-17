import FeedClient from './FeedClient';

// This is the new home for the community feed.
export default function FeedPage() {
  return (
    <main className="bg-background text-foreground min-h-screen">
      <FeedClient />
    </main>
  );
}
