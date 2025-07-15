/**
 * @fileOverview Initializes the Genkit AI instance for client-side use.
 *
 * This file configures and exports the primary 'ai' object.
 * It is designed to be used throughout the application to interact with Genkit flows.
 * The configuration dynamically reads the API key from the browser's localStorage.
 */
import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';

let apiKey: string | null = null;
if (typeof window !== 'undefined') {
  apiKey = localStorage.getItem('google_api_key');
}

// This is the global AI provider instance.
// It is initialized here and can be used throughout the application on the client-side.
export const ai = genkit({
  plugins: [
    googleAI({
      apiKey: apiKey || 'YOUR_GOOGLE_API_KEY', // Fallback to avoid breaking on init
    }),
  ],
  // By default, we will use the latest Gemini 1.5 Flash model.
  model: 'googleai/gemini-1.5-flash-latest',
});

/**
 * Checks if the user has provided a valid API key.
 * @returns {boolean} True if a non-placeholder API key is available.
 */
export function isConfigured() {
  if (typeof window === 'undefined') return false;
  const key = localStorage.getItem('google_api_key');
  return !!key && key !== 'YOUR_GOOGLE_API_KEY';
}
