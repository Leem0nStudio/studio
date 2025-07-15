'use server';
/**
 * @fileOverview Initializes the Genkit AI instance for client-side use.
 *
 * This file configures and exports the primary 'ai' object.
 * It is designed to be used throughout the application to interact with Genkit flows.
 * The configuration dynamically uses a user-provided API key from localStorage,
 * falling back to environment variables if not available.
 */
import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';
import {isClient} from '@/lib/utils';

// This is the key we use to store the user's API key in local storage.
const API_KEY_STORAGE_KEY = 'google_api_key';

let apiKey: string | undefined = process.env.GOOGLE_API_KEY || process.env.GEMINI_API_KEY;

if (isClient()) {
  const storedApiKey = localStorage.getItem(API_KEY_STORAGE_KEY);
  if (storedApiKey) {
    apiKey = storedApiKey;
  }
}

// This is the global AI provider instance.
// It is initialized here and can be used throughout the application.
export const ai = genkit({
  plugins: [googleAI(apiKey ? {apiKey} : undefined)],
  // By default, we will use the latest Gemini 1.5 Flash model.
  model: 'googleai/gemini-1.5-flash-latest',
});
