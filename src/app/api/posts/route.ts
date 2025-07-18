
import { NextRequest, NextResponse } from 'next/server';
import { admin } from '@/lib/firebase-admin';
import { getAuth } from 'firebase-admin/auth';
import type { PublicPost } from '@/lib/types';

const FEED_COLLECTION = 'public-feed';

/**
 * Handles POST requests to add a new post to the public feed.
 * This operation requires authentication and is handled securely on the server.
 * The GET handler is no longer needed as data is fetched client-side.
 */
export async function POST(req: NextRequest) {
    const authorization = req.headers.get('Authorization');
    if (!authorization?.startsWith('Bearer ')) {
        return NextResponse.json({ error: 'Unauthorized: Missing Authorization header.' }, { status: 401 });
    }
    
    const idToken = authorization.split('Bearer ')[1];
    let userId: string;

    try {
        const decodedToken = await getAuth(admin.app()).verifyIdToken(idToken);
        userId = decodedToken.uid;
    } catch (error) {
        console.error('Error verifying auth token:', error);
        return NextResponse.json({ error: 'Unauthorized: Invalid token.' }, { status: 401 });
    }
    
    try {
        const db = admin.firestore();
        if (!db) {
            console.error('Firestore not initialized. Check firebase-admin.ts');
            return NextResponse.json({ error: 'Server configuration error.' }, { status: 503 });
        }

        const postData: Omit<PublicPost, 'id' | 'createdAt'> = await req.json();
        
        // Security check: Ensure the authorId in the payload matches the authenticated user
        if (postData.authorId !== userId) {
            return NextResponse.json({ error: 'Forbidden: authorId mismatch.' }, { status: 403 });
        }

        const docRef = await db.collection(FEED_COLLECTION).add({
            ...postData,
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
        });
        
        const docSnap = await docRef.get();
        const finalData = docSnap.data();

        return NextResponse.json({ 
            id: docRef.id, 
            ...finalData,
            createdAt: finalData?.createdAt?.toDate().toISOString(), // Ensure serializable date
        }, { status: 201 });

    } catch (error) {
        console.error('Error adding post to feed:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
