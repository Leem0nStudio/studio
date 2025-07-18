
import admin from 'firebase-admin';

// This file initializes the Firebase Admin SDK, which is necessary for server-side
// operations like Server Actions and API routes that interact with Firebase services
// with elevated privileges.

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
        privateKey: (process.env.FIREBASE_PRIVATE_KEY || '').replace(/\\n/g, '\n'),
      }),
      storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    });
    console.log('Firebase Admin SDK initialized successfully.');
  } catch (error: any) {
    console.error('Firebase Admin initialization error:', error.stack);
  }
} else if (!admin.apps.length) {
    console.warn('Firebase Admin credentials not found in environment. Server-side Firebase features will be disabled.');
}


// Export only the initialized admin instance.
// Other parts of the app will get the firestore instance from this.
export { admin };
