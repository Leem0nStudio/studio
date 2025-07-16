
'use client';

import { useUserData } from './useUserData';

/**
 * Custom hook to determine if the current user has Pro status.
 * For now, "Pro" status is granted to any user who has provided their own API key.
 * This can be expanded later to check for a subscription-based role.
 */
export function useProStatus() {
  const { userData, loading } = useUserData();

  // A user is considered "Pro" if they have an API key.
  const isPro = !!userData?.apiKey;

  return { 
    isPro,
    loading, // Pass loading state to know when the check is complete.
  };
}
