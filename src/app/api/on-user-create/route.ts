
import { NextRequest, NextResponse } from 'next/server';
import { admin } from '@/lib/firebase/firebase-admin';

// This is a simplified webhook endpoint meant to be triggered by an
// "Auth user creation" event, potentially via a Firebase Extension or a similar mechanism.
// It receives new user data and creates a corresponding document in Firestore.

// Define admin UIDs in a constant for easy management.
const ADMIN_UIDS = ['YOUR_ADMIN_UID_HERE']; 

export async function POST(req: NextRequest) {
  try {
    // In a real scenario, you'd add a secret to verify the request is from a trusted source.
    // For example: const secret = req.headers.get('x-trigger-secret');
    // if (secret !== process.env.YOUR_TRIGGER_SECRET) {
    //   return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    // }

    const { uid, email, displayName, photoURL } = await req.json();

    if (!uid) {
      return NextResponse.json({ error: 'Missing UID in request body' }, { status: 400 });
    }

    const db = admin.firestore();
    if (!db) {
      throw new Error('Firestore not initialized. Check firebase-admin.ts');
    }

    const userRef = db.collection('users').doc(uid);
    const role = ADMIN_UIDS.includes(uid) ? 'admin' : 'user';

    await userRef.set({
      uid,
      email: email || null,
      displayName: displayName || email?.split('@')[0] || 'New User',
      photoURL: photoURL || null,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      language: 'en',
      contentMode: 'sfw',
      role: role,
    });

    return NextResponse.json({ success: true, message: `User document created for ${uid}` }, { status: 201 });

  } catch (error: any) {
    console.error('Error in on-user-create webhook:', error);
    return NextResponse.json({ error: 'Internal Server Error', details: error.message }, { status: 500 });
  }
}
