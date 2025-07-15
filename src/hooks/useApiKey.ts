
'use client';

import { useState, useEffect, useCallback } from 'react';
import { useUserData } from './useUserData';
import { isFirebaseConfigured } from '@/lib/firebase';
import { isClient } from '@/lib/utils';

// This local storage functionality will now only serve as a fallback
// if Firebase is not configured at all.
const API_KEY_STORAGE_KEY = 'gemini_api_key';

function useLocalApiKey() {
  const [apiKey, setApiKey] = useState<string | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (isClient()) {
        const storedKey = localStorage.getItem(API_KEY_STORAGE_KEY);
        setApiKey(storedKey);
        setIsLoaded(true);
    }
  }, []);

  const setLocalApiKey = useCallback((key: string) => {
    localStorage.setItem(API_KEY_STORAGE_KEY, key);
    setApiKey(key);
  }, []);

  const deleteLocalApiKey = useCallback(() => {
    localStorage.removeItem(API_KEY_STORAGE_KEY);
    setApiKey(null);
  }, []);

  return { apiKey, setApiKey: setLocalApiKey, deleteApiKey: deleteLocalApiKey, isLoaded };
}

// This is now the primary hook for API key management.
function useRemoteApiKey() {
  const { userData, updateUserData, loading } = useUserData();

  const apiKeyFromUserData = userData?.apiKey || null;

  const setRemoteApiKey = (key: string) => {
      // No need to check for userData here, updateUserData handles it.
      updateUserData({ apiKey: key });
  };
  
  const deleteRemoteApiKey = () => {
      // Setting the key to an empty string effectively deletes it.
      updateUserData({ apiKey: '' });
  };

  return { 
    apiKey: apiKeyFromUserData, 
    setApiKey: setRemoteApiKey,
    deleteApiKey: deleteRemoteApiKey,
    // The key is "loaded" when the user data is no longer loading.
    isLoaded: !loading
  };
}

/**
 * Custom hook to manage the Gemini API key.
 * If Firebase is configured, it uses the remote user profile (Firestore) as the source of truth.
 * If Firebase is not configured, it falls back to using local storage.
 * This aligns with a server-centric architecture while allowing local-only development.
 */
export function useApiKey() {
  // The logic is now simplified: if Firebase is available, use it. Otherwise, use local.
  if (isFirebaseConfigured) {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    return useRemoteApiKey();
  }
  // eslint-disable-next-line react-hooks/rules-of-hooks
  return useLocalApiKey();
}
