
'use client';

import { useUserData } from './useUserData';

export function useApiKey() {
  const { userData, loading } = useUserData();

  return { 
    apiKey: userData?.apiKey || null, 
    isLoaded: !loading 
  };
}
