
import { NextRequest, NextResponse } from 'next/server';
import { admin } from '@/lib/server/firebase-admin';
import { getAuth } from 'firebase-admin/auth';
import type { PublicPost } from '@/lib/types';

const FEED_COLLECTION = 'public-feed';

// Helper to authenticate and get user UID
async function getUserId(req: NextRequest): Promise<string | null> {
    if (!admin.apps.length) return null;

    const authorization = req.headers.get('Authorization');
    if (authorization?.startsWith('Bearer ')) {
        const idToken = authorization.split('Bearer ')[1];
        try {
            const decodedToken = await getAuth(admin.app()).verifyIdToken(idToken);
            return decodedToken.uid;
        } catch (error) {
            console.error('Error verifying auth token:', error);
            return null;
        }
    }
    return null;
}

// POST: Add a new post to the public feed
export async function POST(req: NextRequest) {
    const userId = await getUserId(req);
    if (!userId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const postData: Omit<PublicPost, 'id' | 'createdAt'> = await req.json();
        
        if (!admin.apps.length) {
            return NextResponse.json({ error: 'Server configuration error' }, { status: 503 });
        }
        const db = admin.firestore();

        // Ensure the authorId matches the authenticated user
        if (postData.authorId !== userId) {
            return NextResponse.json({ error: 'Forbidden: Author ID does not match authenticated user.' }, { status: 403 });
        }
        
        const docRef = await db.collection(FEED_COLLECTION).add({
            ...postData,
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
        });

        const docSnap = await docRef.get();
        const data = docSnap.data();

        return NextResponse.json({ 
            id: docSnap.id, 
            ...data,
            createdAt: data?.createdAt?.toDate().toISOString(),
        }, { status: 201 });

    } catch (error) {
        console.error('Error adding post to feed:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
