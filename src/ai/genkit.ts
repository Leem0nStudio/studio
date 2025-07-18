
/**
 * @fileOverview Initializes a global Genkit instance for general purpose use.
 * This instance can be used for flows that do NOT require per-user API keys.
 * Flows requiring user-specific keys should instantiate their own Genkit client.
 */
import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';

export const ai = genkit({
  plugins: [
    // The googleAI plugin is configured globally. For user-specific keys,
    // a new genkit instance must be created in the flow itself.
    googleAI(),
  ],
  logSinks: [],
  traceSinks: [],
  defaultModel: 'googleai/gemini-1.5-flash-latest',
});
