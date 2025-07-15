
'use client';

import { useState, useEffect, useCallback } from 'react';

const API_KEY_STORAGE_KEY = 'google_api_key';

export function useApiKey() {
  const [apiKey, setApiKeyState] = useState<string | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const storedApiKey = localStorage.getItem(API_KEY_STORAGE_KEY);
      if (storedApiKey) {
        setApiKeyState(storedApiKey);
      }
    } catch (error) {
      console.error("Failed to load api key from localStorage", error);
    } finally {
        setIsLoaded(true);
    }
  }, []);

  const setApiKey = useCallback((key: string) => {
    try {
      localStorage.setItem(API_KEY_STORAGE_KEY, key);
      setApiKeyState(key);
    } catch (error) {
      console.error("Failed to save api key to localStorage", error);
    }
  }, []);

  const deleteApiKey = useCallback(() => {
    try {
      localStorage.removeItem(API_KEY_STORAGE_KEY);
      setApiKeyState(null);
    } catch (error) {
      console.error("Failed to delete api key from localStorage", error);
    }
  }, []);

  return { apiKey, setApiKey, deleteApiKey, isLoaded };
}
