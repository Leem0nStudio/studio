
'use client';

import { useUserData } from './useUserData';

/**
 * Custom hook to manage the Gemini API key, fetching it exclusively from the remote user profile in Firestore.
 * This aligns with an online-only, server-centric architecture.
 */
export function useApiKey() {
  const { userData, updateUserData, loading } = useUserData();

  const apiKey = userData?.apiKey || null;

  const setApiKey = (key: string) => {
    if (!key) return;
    updateUserData({ apiKey: key });
  };
  
  const deleteApiKey = () => {
    updateUserData({ apiKey: '' });
  };

  return { 
    apiKey, 
    setApiKey,
    deleteApiKey,
    isLoaded: !loading // The key is considered "loaded" when user data fetching is complete.
  };
}
