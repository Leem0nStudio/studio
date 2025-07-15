/**
 * @fileOverview Initializes the Genkit AI instance for server-side use.
 */
import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';
import {firebasePlugin} from '@genkit-ai/firebase';

export const ai = genkit({
  plugins: [
    firebasePlugin(), // Use Firebase for auth and production features.
    googleAI({
      apiKey: process.env.GOOGLE_API_KEY,
    }),
  ],
  logSinks: [process.env.NODE_ENV === 'dev' ? 'firebase' : 'firebase'],
  traceSinks: [process.env.NODE_ENV === 'dev' ? 'firebase' : 'firebase'],
  // By default, we will use the latest Gemini 1.5 Flash model.
  // This can be configured on a per-flow basis.
  defaultModel: 'googleai/gemini-1.5-flash-latest',
});
