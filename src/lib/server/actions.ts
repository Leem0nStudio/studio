
'use server';

import { admin } from '@/lib/server/firebase-admin';

// Define admin UIDs in a constant for easy management.
const ADMIN_UIDS = ['YOUR_ADMIN_UID_HERE']; 

interface CreateUserProfileData {
    uid: string;
    email: string | null;
    displayName: string | null;
    photoURL: string | null;
}

/**
 * A Server Action to create a user document in Firestore.
 * This is called from the client-side AuthProvider after a new user
 * is successfully created in Firebase Authentication.
 * @param data - The new user's data from Firebase Auth.
 */
export async function createUserProfile(data: CreateUserProfileData) {
    const { uid, email, displayName, photoURL } = data;
    
    if (!uid) {
        throw new Error('Missing UID in request data');
    }

    try {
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

        return { success: true, message: `User document created for ${uid}` };

    } catch (error: any) {
        console.error('Error in createUserProfile Server Action:', error);
        // In a real app, you might want to throw the error to be caught by the client
        // or return a structured error object.
        throw new Error(`Failed to create user profile: ${error.message}`);
    }
}
