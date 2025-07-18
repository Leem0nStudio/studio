
import { redirect } from 'next/navigation';
import { getAuth } from 'firebase-admin/auth';
import { cookies } from 'next/headers';
import { admin } from '@/lib/firebase/firebase-admin';

// The main page now acts as a router, directing users based on their auth state.
// This provides a more logical entry point into the application.
export default async function RootPage() {
  try {
    const sessionCookie = cookies().get('session')?.value;
    if (sessionCookie) {
      // If a session cookie exists, verify it.
      await getAuth(admin.app()).verifySessionCookie(sessionCookie, true);
      // If the cookie is valid, the user is authenticated. Redirect to their gallery.
      redirect('/gallery');
    }
  } catch (error) {
    // If the cookie is invalid or expired, proceed as an unauthenticated user.
    // No action needed here, will fall through to the redirect below.
  }

  // Unauthenticated users are directed to the community feed.
  redirect('/feed');
}
