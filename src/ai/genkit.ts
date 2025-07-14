import {genkit, configureGenkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';

// This is the global AI provider instance.
// It is initialized here and can be used throughout the application.
export const ai = genkit({
  plugins: [googleAI()],
  // By default, we will use the latest Gemini 1.5 Flash model.
  model: 'googleai/gemini-1.5-flash-latest',
});
