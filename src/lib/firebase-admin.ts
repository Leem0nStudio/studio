
import admin from 'firebase-admin';

// This file initializes the Firebase Admin SDK, which is necessary for server-side
// operations like handling webhooks and interacting with Firebase services (e.g., Storage, Firestore)
// with elevated privileges.

let bucket: admin.storage.Bucket;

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
    // Initialize bucket only after successful app initialization
    bucket = admin.storage().bucket();
  } catch (error: any) {
    console.error('Firebase Admin initialization error', error.stack);
  }
} else if (admin.apps.length) {
    // If app is already initialized, just get the bucket.
    bucket = admin.storage().bucket();
} else {
    console.warn('Firebase Admin credentials not found. Skipping initialization.');
}

// Export the initialized admin instance and a reference to the default storage bucket.
// @ts-ignore
export { admin, bucket };
