
'use client';

import { useUserData } from './useUserData';

/**
 * Custom hook to determine if the current user is an admin.
 * It checks the 'role' field in the user's profile data from Firestore.
 */
export function useAdmin() {
  const { userData, loading } = useUserData();

  const isAdmin = userData?.role === 'admin';

  return { 
    isAdmin,
    loading, // Pass loading state to know when the check is complete.
  };
}
