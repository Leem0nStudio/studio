
import { NextRequest, NextResponse } from 'next/server';
import { admin } from '@/lib/server/firebase-admin';
import { getAuth } from 'firebase-admin/auth';
import type { Preset } from '@/lib/types';

const PRESETS_COLLECTION = 'presets';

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

// POST: Add a new preset for the authenticated user
export async function POST(req: NextRequest) {
    const userId = await getUserId(req);
    if (!userId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const newPreset: Omit<Preset, 'id' | 'userId'> = await req.json();
        
        if (!admin.apps.length) {
            return NextResponse.json({ error: 'Server configuration error' }, { status: 503 });
        }
        const db = admin.firestore();

        const docRef = await db.collection(PRESETS_COLLECTION).add({
            ...newPreset,
            userId: userId,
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
        console.error('Error adding preset:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

// PUT: Update an existing preset
export async function PUT(req: NextRequest) {
    const userId = await getUserId(req);
    if (!userId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const updatedPreset: Preset = await req.json();
        const { id, ...dataToUpdate } = updatedPreset;

        if (!id) {
            return NextResponse.json({ error: 'Preset ID is required' }, { status: 400 });
        }

        if (!admin.apps.length) {
            return NextResponse.json({ error: 'Server configuration error' }, { status: 503 });
        }
        const db = admin.firestore();
        
        const docRef = db.collection(PRESETS_COLLECTION).doc(id);
        const docSnap = await docRef.get();

        if (!docSnap.exists() || docSnap.data()?.userId !== userId) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        await docRef.update(dataToUpdate);
        return NextResponse.json({ message: 'Preset updated successfully' });
    } catch (error) {
        console.error('Error updating preset:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

// DELETE: Delete a preset
export async function DELETE(req: NextRequest) {
    const userId = await getUserId(req);
    if (!userId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const { id } = await req.json();
        if (!id) {
            return NextResponse.json({ error: 'Preset ID is required' }, { status: 400 });
        }

        if (!admin.apps.length) {
            return NextResponse.json({ error: 'Server configuration error' }, { status: 503 });
        }
        const db = admin.firestore();

        const docRef = db.collection(PRESETS_COLLECTION).doc(id);
        const docSnap = await docRef.get();
        if (!docSnap.exists() || docSnap.data()?.userId !== userId) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        await docRef.delete();
        return NextResponse.json({ message: 'Preset deleted successfully' });
    } catch (error) {
        console.error('Error deleting preset:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
