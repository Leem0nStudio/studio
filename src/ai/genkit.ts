/**
 * @fileOverview Initializes the Genkit AI instance for server-side use.
 */
import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';

export const ai = genkit({
  plugins: [
    googleAI({
      apiKey: process.env.GOOGLE_API_KEY,
    }),
  ],
  logSinks: [],
  traceSinks: [],
  // By default, we will use the latest Gemini 1.5 Flash model.
  // This can be configured on a per-flow basis.
  defaultModel: 'googleai/gemini-1.5-flash-latest',
});
