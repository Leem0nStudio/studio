
'use client';

import type { PublicPost } from '@/lib/types';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Languages, LogIn, User, AlertTriangle, Eye as ShowIcon } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { useAuth, isFirebaseConfigured, firestore } from '@/lib/firebase';
import { Skeleton } from '@/components/ui/skeleton';
import { useCollectionData } from 'react-firebase-hooks/firestore';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import { useMemo, useState } from 'react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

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
function FeedError({ error, t }: { error: Error; t: (key: string, options?: any) => string }) {
  return (
    <Alert variant="destructive" className="mt-4 border-3">
      <AlertTriangle className="h-4 w-4" />
      <AlertTitle>{t('errorLoading', { entity: t('characters') })}</AlertTitle>
      <AlertDescription>
        {error.message}
        <p className="text-sm mt-4">{t('errorLoading', { entity: t('characters') })}</p>
      </AlertDescription>
    </Alert>
  );
}

// --- Sub-component for the Post Card ---
function PostCard({ post, t }: { post: PublicPost; t: (key: string, options?: any) => string }) {
    const [revealedPosts, setRevealedPosts] = useState<Record<string, boolean>>({});

    const isRevealed = revealedPosts[post.id!] || false;

    return (
        <div className="space-y-2 inline-block w-full break-inside-avoid-column">
            <div className="relative group overflow-hidden border-3 border-border/20 bg-card">
                 <img
                    src={post.imageUrl}
                    alt={post.title}
                    className={cn(
                        "w-full h-auto object-cover transition-all duration-300",
                        post.isNsfw && !isRevealed && "blur-lg"
                    )}
                    data-ai-hint="character art"
                    loading="lazy"
                />
                
                {post.isNsfw && !isRevealed && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                        <Button onClick={() => setRevealedPosts(prev => ({ ...prev, [post.id!]: true }))}>
                            <ShowIcon className="mr-2 h-4 w-4" /> Show Content
                        </Button>
                    </div>
                )}
                
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent p-4 transition-opacity duration-300 opacity-100 group-hover:opacity-0">
                    <h3 className="text-sm font-medium leading-none tracking-tight uppercase text-primary-foreground drop-shadow-lg">{post.title}</h3>
                    <p className="text-xs text-muted-foreground/80 mt-1">by {post.authorName}</p>
                    {post.description && <p className="text-xs text-primary-foreground/90 mt-2 line-clamp-2">{post.description}</p>}
                </div>
                
                <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                     <Link href={`/character/${post.originalPresetId}`} passHref>
                        <Button variant="outline">{t('viewDetails')}</Button>
                    </Link>
                </div>
            </div>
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
  
  const postsQuery = useMemo(() => {
    if (!firestore) return undefined;
    return query(collection(firestore, 'public-feed'), orderBy('createdAt', 'desc'), limit(20));
  }, []);

  const [posts, postsLoading, error] = useCollectionData(postsQuery, {
    idField: 'id',
  });

  const toggleLanguage = () => {
    setLanguage(currentLanguage === 'en' ? 'es' : 'en');
  };

  const isLoading = (isFirebaseConfigured && authLoading) || postsLoading;

  return (
    <div className="container mx-auto max-w-7xl p-4 font-body">
      <header className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <h1 className="text-xl sm:text-2xl uppercase">{t('communityFeed')}</h1>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={toggleLanguage} title={t('toggleLanguage')}>
            <Languages />
          </Button>
          {user ? (
            <Link href="/gallery">
              <Button variant="outline">
                <User className="mr-0 sm:mr-2 h-4 w-4" />
                <span className="hidden sm:inline">{t('characterGallery')}</span>
              </Button>
            </Link>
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
        {isLoading ? (
          <FeedSkeleton />
        ) : error ? (
          <FeedError error={error} t={t} />
        ) : (
          <FeedContent posts={(posts as PublicPost[]) || []} t={t} />
        )}
      </main>
    </div>
  );
}
