/**
 * @fileOverview Initializes the Genkit AI instance for server-side use.
 */
import {genkit, type Genkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';

// This function will now be responsible for providing a configured Genkit instance.
// It takes the API key as an argument, making it dynamic and user-specific.
export function getAiClient(apiKey: string): Genkit {
  if (!apiKey) {
    throw new Error('API key is required to initialize the AI client.');
  }

  // In the future, a switch statement here could initialize different providers
  // based on user preferences (e.g., 'deepseek', 'anthropic').
  return genkit({
    plugins: [
      googleAI({
        apiKey: apiKey,
      }),
    ],
    logSinks: [],
    traceSinks: [],
    // By default, we will use the latest Gemini 1.5 Flash model.
    // This can be configured on a per-flow basis.
    defaultModel: 'googleai/gemini-1.5-flash-latest',
  });
}
