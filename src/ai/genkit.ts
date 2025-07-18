
/**
 * @fileOverview Initializes the global Genkit instance.
 * This instance uses server-side environment variables for authentication.
 */
import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';

// This file is intentionally left simple.
// The per-request API key logic is now handled inside each flow
// to support multi-user environments.

export const ai = genkit({
  plugins: [
    googleAI(),
  ],
  logSinks: [],
  traceSinks: [],
  defaultModel: 'googleai/gemini-1.5-flash-latest',
});
