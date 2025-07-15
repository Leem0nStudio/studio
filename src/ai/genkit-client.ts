import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/googleai';

// This is the key we use to store the user's API key in local storage.
const API_KEY_STORAGE_KEY = 'google_api_key';

/**
 * Gets a Genkit client instance configured with the user's API key.
 * This function is intended to be called on the client-side.
 * 
 * @returns A configured Genkit instance, or null if no API key is found.
 */
export function getAiClient() {
  if (typeof window === 'undefined') {
    // This should not be called on the server.
    return null;
  }
  
  const apiKey = localStorage.getItem(API_KEY_STORAGE_KEY);
  if (!apiKey) {
    return null; // No API key stored, can't create a client.
  }
  
  // Create a new Genkit instance on-the-fly with the user's key.
  return genkit({
    plugins: [googleAI({ apiKey })],
    model: 'googleai/gemini-1.5-flash-latest',
  });
}
