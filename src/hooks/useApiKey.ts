
'use client';

import { useState, useEffect, useCallback } from 'react';
import { useUserData } from './useUserData';
import { isFirebaseConfigured } from '@/lib/firebase';
import { isClient } from '@/lib/utils';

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

function useRemoteApiKey() {
  const { userData, updateUserData, loading } = useUserData();

  const setRemoteApiKey = (key: string) => {
      updateUserData({ apiKey: key });
  };
  
  const deleteRemoteApiKey = () => {
      updateUserData({ apiKey: '' });
  };

  return { 
    apiKey: userData?.apiKey || null, 
    setApiKey: setRemoteApiKey,
    deleteApiKey: deleteRemoteApiKey,
    isLoaded: !loading 
  };
}

export function useApiKey() {
  if (isFirebaseConfigured) {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    return useRemoteApiKey();
  }
  // eslint-disable-next-line react-hooks/rules-of-hooks
  return useLocalApiKey();
}
