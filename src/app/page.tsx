
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowRight, BookOpen, Layers, Users } from 'lucide-react';
import { CharacterCard } from '@/components/character/CharacterCard';
import { admin } from '@/lib/server/firebase-admin';
import type { PublicPost } from '@/lib/types';
import { officialStorePacks } from '@/lib/store-packs';
import { Badge } from '@/components/ui/badge';

// Fetch latest 4 characters from the public feed
async function getFeaturedCharacters() {
  // This is the critical fix: Check if the admin app is initialized before using it.
  if (!admin.apps.length) {
    console.warn("Firebase Admin not initialized, skipping featured characters fetch.");
    return [];
  }
  
  const db = admin.firestore();

  try {
    const feedQuery = await db.collection('public-feed')
      .orderBy('createdAt', 'desc')
      .limit(4)
      .get();
    
    return feedQuery.docs.map(doc => ({ id: doc.id, ...doc.data() } as PublicPost));
  } catch (error) {
    console.error("Failed to fetch featured characters:", error);
    return [];
  }
}

export default async function LandingPage() {
  const featuredCharacters = await getFeaturedCharacters();

  return (
    <div className="bg-background text-foreground">
      {/* Hero Section */}
      <section className="py-20 sm:py-32 border-b">
        <div className="container mx-auto px-4 text-center">
          <Badge variant="outline" className="mb-4">Unleash Your Imagination</Badge>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight mb-4 font-headline">
            The Ultimate AI Character Engine
          </h1>
          <p className="max-w-2xl mx-auto text-lg text-muted-foreground mb-8">
            Craft, visualize, and bring to life unique characters with the power of generative AI. From detailed prompts to stunning visuals, your story starts here.
          </p>
          <div className="flex justify-center gap-4">
            <Link href="/creator">
              <Button size="lg">
                Start Creating <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link href="/feed">
              <Button size="lg" variant="outline">
                Explore the Feed
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Characters Section */}
      {featuredCharacters.length > 0 && (
        <section className="py-20 bg-muted/20">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl font-bold text-center mb-2 font-headline">Featured Characters</h2>
            <p className="text-muted-foreground text-center mb-8">
              See what the community has been creating.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredCharacters.map(post => (
                 <Link href={`/character/${post.originalPresetId}`} key={post.id} passHref>
                    <CharacterCard
                        preset={{ name: post.title, images: [{ url: post.imageUrl }] }}
                        authorName={post.authorName}
                        className="h-full"
                    />
                 </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* New Data Packs Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-2 font-headline">New Data Packs</h2>
          <p className="text-muted-foreground text-center mb-8">
            Expand your creative toolkit with our latest premium packs.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {officialStorePacks.map(pack => (
              <Link href="/store" key={pack.name}>
                <Card className="h-full hover:border-primary transition-colors flex flex-col sm:flex-row items-center overflow-hidden">
                    <img src={pack.coverImage} alt={pack.name} className="w-full sm:w-1/3 h-48 sm:h-full object-cover" data-ai-hint="fantasy art" />
                    <div className="p-6 flex-1">
                        <Badge variant="premium" className="mb-2">Premium</Badge>
                        <h3 className="text-xl font-bold mb-2">{pack.name.replace(/([A-Z])/g, ' $1').trim()}</h3>
                        <p className="text-sm text-muted-foreground">Unlock a new set of exclusive character options, from gothic armor to cyberpunk outfits.</p>
                    </div>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

       {/* Features Section */}
      <section className="py-20 bg-muted/20">
        <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold mb-12 font-headline">Everything You Need to Create</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex flex-col items-center">
                <div className="p-4 bg-primary/10 rounded-full mb-4">
                    <Layers className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-bold mb-2">Deep Customization</h3>
                <p className="text-muted-foreground">
                Fine-tune every detail of your character with an extensive library of options and data packs.
                </p>
            </div>
            <div className="flex flex-col items-center">
                <div className="p-4 bg-primary/10 rounded-full mb-4">
                    <BookOpen className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-bold mb-2">AI-Powered Storytelling</h3>
                <p className="text-muted-foreground">
                Generate rich backstories and biographies for your characters with a single click.
                </p>
            </div>
            <div className="flex flex-col items-center">
                <div className="p-4 bg-primary/10 rounded-full mb-4">
                    <Users className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-bold mb-2">Community Driven</h3>
                <p className="text-muted-foreground">
                Share your creations with the community, and get inspired by what others have made.
                </p>
            </div>
            </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t">
        <div className="container mx-auto px-4 text-center text-muted-foreground text-sm">
          <p>&copy; {new Date().getFullYear()} Character Engine. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
