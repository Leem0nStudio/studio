/**
 * @fileOverview Initializes the Genkit AI instance for client-side use.
 *
 * This file configures and exports a function to get a Genkit AI instance.
 * It is designed to be used throughout the application to interact with Genkit flows,
 * configured on-the-fly with a user-provided API key.
 */
import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';

/**
 * Creates and returns a Genkit AI instance configured with the provided API key.
 * @param apiKey The Google AI API key.
 * @returns A configured Genkit AI instance.
 */
export function getAiInstance(apiKey: string) {
  return genkit({
    plugins: [
      googleAI({
        apiKey: apiKey,
      }),
    ],
    // By default, we will use the latest Gemini 1.5 Flash model.
    model: 'googleai/gemini-1.5-flash-latest',
  });
}
