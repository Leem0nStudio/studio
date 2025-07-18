/**
 * @fileOverview Initializes the global Genkit instance.
 * This instance uses server-side environment variables for authentication.
 */
import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';

// A global, pre-configured AI instance for all operations.
// It automatically uses GOOGLE_API_KEY from the server's environment.
export const ai = genkit({
  plugins: [
    googleAI(),
  ],
  logSinks: [],
  traceSinks: [],
  defaultModel: 'googleai/gemini-1.5-flash-latest',
});