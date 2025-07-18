
import { NextRequest, NextResponse } from 'next/server';
import { admin } from '@/lib/firebase-admin';
import { getAuth } from 'firebase-admin/auth';
import type { PublicPost } from '@/lib/types';

const FEED_COLLECTION = 'public-feed';

// GET: Fetch the public feed. This endpoint is public and does not require authentication.
export async function GET(req: NextRequest) {
    try {
        const db = admin.firestore();
        if (!db) {
            console.error('Firestore not initialized. Check firebase-admin.ts');
            return NextResponse.json({ error: 'Server configuration error' }, { status: 503 });
        }
        
        const feedQuery = db.collection(FEED_COLLECTION).orderBy('createdAt', 'desc').limit(20);
        const snapshot = await feedQuery.get();
        
        const posts: PublicPost[] = snapshot.docs.map(doc => {
            const data = doc.data();
            // Convert Firestore Timestamp to a serializable format (ISO string)
            const post: PublicPost = { 
                id: doc.id, 
                ...data,
                createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : new Date().toISOString()
            } as PublicPost;
            return post;
        });

        return NextResponse.json(posts);

    } catch (error) {
        console.error('Error fetching public feed:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}


// POST: Add a new post to the public feed. This requires authentication.
export async function POST(req: NextRequest) {
    const authorization = req.headers.get('Authorization');
    let userId: string | null = null;

    if (authorization?.startsWith('Bearer ')) {
        const idToken = authorization.split('Bearer ')[1];
        try {
            const decodedToken = await getAuth(admin.app()).verifyIdToken(idToken);
            userId = decodedToken.uid;
        } catch (error) {
            console.error('Error verifying auth token:', error);
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }
    }
    
    if (!userId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const db = admin.firestore();
        if (!db) {
            console.error('Firestore not initialized. Check firebase-admin.ts');
            return NextResponse.json({ error: 'Server configuration error' }, { status: 503 });
        }

        const postData: Omit<PublicPost, 'id' | 'createdAt'> = await req.json();
        
        // Security check: Ensure the authorId in the payload matches the authenticated user
        if (postData.authorId !== userId) {
            return NextResponse.json({ error: 'Forbidden: authorId mismatch' }, { status: 403 });
        }

        const docRef = await db.collection(FEED_COLLECTION).add({
            ...postData,
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
        });
        
        return NextResponse.json({ id: docRef.id, ...postData }, { status: 201 });

    } catch (error) {
        console.error('Error adding post to feed:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
