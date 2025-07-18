
import admin from 'firebase-admin';
import type { App } from 'firebase-admin/app';
import type { Storage, Bucket } from 'firebase-admin/storage';
import type { Firestore } from 'firebase-admin/firestore';

// This file initializes the Firebase Admin SDK, which is necessary for server-side
// operations like handling webhooks and interacting with Firebase services (e.g., Storage, Firestore)
// with elevated privileges.

let app: App | undefined;
let storage: Storage | undefined;
let bucket: Bucket | undefined;
let db: Firestore | undefined;

const hasCredentials =
  process.env.FIREBASE_PROJECT_ID &&
  process.env.FIREBASE_CLIENT_EMAIL &&
  process.env.FIREBASE_PRIVATE_KEY;

if (hasCredentials && !admin.apps.length) {
  try {
    // The service account credentials should be stored securely in environment variables.
    // The private key needs to have its newline characters correctly formatted.
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
      }),
      storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
    });
    console.log('Firebase Admin SDK initialized successfully.');
  } catch (error: any) {
    console.error('Firebase Admin initialization error:', error.stack);
  }
} else if (!hasCredentials) {
    console.warn('Firebase Admin credentials not found in environment. Skipping initialization.');
}

if (admin.apps.length > 0) {
    app = admin.apps[0]!;
    storage = admin.storage(app);
    if(process.env.FIREBASE_STORAGE_BUCKET) {
        bucket = storage.bucket();
    }
    db = admin.firestore(app);
}

const adminInstance = admin;

// Export the initialized admin instance and references to services
// These might be undefined if initialization fails, so check for their existence before use.
export { adminInstance as admin, bucket, db };
