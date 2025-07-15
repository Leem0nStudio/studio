/**
 * @fileOverview Initializes the Genkit AI instance for server-side use.
 *
 * This file configures and exports the primary 'ai' object.
 * It is designed to be used throughout the application to interact with Genkit flows.
 * The configuration uses environment variables for the API key.
 */
import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';

// This is the global AI provider instance.
// It is initialized here and can be used throughout the application.
export const ai = genkit({
  plugins: [
    googleAI({
      apiKey: process.env.GOOGLE_API_KEY || process.env.GEMINI_API_KEY,
    }),
  ],
  // By default, we will use the latest Gemini 1.5 Flash model.
  model: 'googleai/gemini-1.5-flash-latest',
});
