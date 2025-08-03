'use client';

import type { PublicPost } from '@/lib/types';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Languages, LogIn, User, AlertTriangle, Eye as ShowIcon, Library, PlusCircle } from 'lucide-react';
import { useI18n } from '@/app/i18n';
import { useAuth, isFirebaseConfigured, firestore } from '@/lib/firebase';
import { Skeleton } from '@/components/ui/skeleton';
import { useState, useEffect } from 'react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { CharacterCard, ViewDetailsButton } from '@/components/character/CharacterCard';
import { collection, getDocs, query, orderBy, limit } from 'firebase/firestore';

const FEED_COLLECTION = 'public-feed';

// --- Sub-component for the Loading State ---
function FeedSkeleton() {
  return (
    <div className="columns-1 sm:columns-2 md:columns-3 lg:columns-4 gap-4 space-y-4">
      {[...Array(8)].map((_, i) => (
        <div key={`skeleton-${i}`} className="inline-block w-full break-inside-avoid-column">
          <Skeleton className="aspect-[3/4] w-full" />
        </div>
      ))}
    </div>
  );
}

// --- Sub-component for the Error State ---
function FeedError({ error, t }: { error: string; t: (key: string, options?: any) => string }) {
  return (
    <Alert variant="destructive" className="mt-4 border-3">
      <AlertTriangle className="h-4 w-4" />
      <AlertTitle>{t('errorLoading', { entity: t('characters') })}</AlertTitle>
      <AlertDescription>
        {error}
      </AlertDescription>
    </Alert>
  );
}

// --- Sub-component for the Post Card ---
function PostCard({ post, t }: { post: PublicPost; t: (key: string, options?: any) => string }) {
    const [isRevealed, setIsRevealed] = useState(false);

    const handleReveal = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsRevealed(true);
    };

    return (
        <div className="space-y-2 inline-block w-full break-inside-avoid-column">
             <CharacterCard
                preset={{ name: post.title, images: [{ url: post.imageUrl, config: {}, seed: '' }], baseConfig: {} }}
                authorName={post.authorName}
                postDescription={post.description}
                className={cn(post.isNsfw && !isRevealed && "blur-lg")}
             >
                {/* Children are rendered on hover */}
                <ViewDetailsButton presetId={post.originalPresetId} t={t} />

                {/* Additional overlay for NSFW content */}
                {post.isNsfw && !isRevealed && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-100 group-hover:opacity-0 transition-opacity">
                        <Button onClick={handleReveal}>
                            <ShowIcon className="mr-2 h-4 w-4" /> {t('showContent', { _default: 'Show Content' })}
                        </Button>
                    </div>
                )}
             </CharacterCard>
             {post.tags && (
                <div className="flex flex-wrap gap-1 px-1">
                    {post.tags.slice(0, 5).map(tag => (
                        <Badge key={tag} variant="secondary" className="capitalize">{tag}</Badge>
                    ))}
                </div>
            )}
        </div>
    )
}


// --- Sub-component for displaying content ---
function FeedContent({ posts, t }: { posts: PublicPost[]; t: (key: string, options?: any) => string }) {
  const validPosts = posts.filter(p => p && p.id);

  if (validPosts.length === 0) {
    return (
      <div className="text-center py-16 border-3 border-dashed border-border">
        <h2 className="text-xl uppercase">{t('noPublicCharacters')}</h2>
        <p className="text-muted-foreground mt-2">{t('noPublicCharactersDesc')}</p>
        <Link href="/creator">
            <Button className="mt-4">{t('createACharacter')}</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="columns-1 sm:columns-2 md:columns-3 lg:columns-4 gap-4 space-y-4">
      {validPosts.map(post => <PostCard key={post.id} post={post} t={t} />)}
    </div>
  );
}

// --- Main FeedClient Component ---
export default function FeedClient() {
  const { t, setLanguage, currentLanguage } = useI18n();
  const { user, loading: authLoading } = useAuth();
  const [posts, setPosts] = useState<PublicPost[]>([]);
  const [postsLoading, setPostsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPosts = async () => {
      // This is the critical fix: Ensure firestore object is available before using it.
      if (!firestore) {
        setError("Firestore is not configured.");
        setPostsLoading(false);
        return;
      }
      setPostsLoading(true);
      setError(null);
      try {
        const feedQuery = query(collection(firestore, FEED_COLLECTION), orderBy('createdAt', 'desc'), limit(20));
        const snapshot = await getDocs(feedQuery);
        
        const fetchedPosts: PublicPost[] = snapshot.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                ...data,
                createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : new Date().toISOString(),
            } as PublicPost;
        });
        setPosts(fetchedPosts);
      } catch (err: any) {
        console.error("Error fetching feed:", err);
        setError(err.message || 'An unknown error occurred while fetching posts.');
      } finally {
        setPostsLoading(false);
      }
    };
    // The dependency array now includes `firestore` itself.
    // The effect will re-run if `firestore` changes from undefined to a value.
    fetchPosts();
  }, [firestore]);

  const toggleLanguage = () => {
    setLanguage(currentLanguage === 'en' ? 'es' : 'en');
  };

  const isLoading = authLoading || postsLoading;

  return (
    <div className="container mx-auto max-w-7xl p-4 font-body">
      <header className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <h1 className="text-xl sm:text-2xl uppercase">{t('communityFeed')}</h1>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={toggleLanguage} title={t('toggleLanguage')}>
            <Languages />
          </Button>
          {isLoading ? (
            <Skeleton className="h-10 w-24" />
          ) : user ? (
            <>
              <Link href="/creator">
                <Button>
                  <PlusCircle className="mr-0 sm:mr-2 h-4 w-4" />
                  <span className="hidden sm:inline">{t('creatorHome')}</span>
                </Button>
              </Link>
              <Link href="/gallery">
                <Button variant="outline">
                  <Library className="mr-0 sm:mr-2 h-4 w-4" />
                  <span className="hidden sm:inline">{t('characterGallery')}</span>
                </Button>
              </Link>
            </>
          ) : isFirebaseConfigured ? (
            <Link href="/login">
              <Button>
                <LogIn className="mr-0 sm:mr-2 h-4 w-4" />
                 <span className="hidden sm:inline">{t('signIn')}</span>
              </Button>
            </Link>
          ) : null}
        </div>
      </header>

      <main>
        {postsLoading ? (
          <FeedSkeleton />
        ) : error ? (
          <FeedError error={error} t={t} />
        ) : (
          <FeedContent posts={posts || []} t={t} />
        )}
      </main>
    </div>
  );
}
