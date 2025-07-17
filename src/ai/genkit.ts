/**
 * @fileOverview Initializes Genkit instances for server-side use.
 * Exports a global `ai` instance for operations without a user-provided API key,
 * and a `getAiClient` function for operations that require a user-specific key.
 */
import {genkit, type Genkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';

// A global, pre-configured AI instance for operations that do not require a user-specific API key.
// This uses the server's environment variables.
export const ai = genkit({
  plugins: [
    googleAI(), // Assumes GOOGLE_API_KEY is in the environment
  ],
  logSinks: [],
  traceSinks: [],
  defaultModel: 'googleai/gemini-1.5-flash-latest',
});

/**
 * Creates and returns a user-specific Genkit instance configured with the provided API key.
 * This is used for flows that need to run on behalf of a specific user with their credentials.
 * @param apiKey The user's Google AI API key.
 * @returns A configured Genkit instance.
 */
export function getAiClient(apiKey: string): Genkit {
  if (!apiKey) {
    throw new Error('API key is required to initialize the AI client.');
  }

  return genkit({
    plugins: [
      googleAI({
        apiKey: apiKey,
      }),
    ],
    logSinks: [],
    traceSinks: [],
    defaultModel: 'googleai/gemini-1.5-flash-latest',
  });
}
