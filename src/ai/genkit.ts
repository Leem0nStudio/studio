/**
 * @fileOverview Initializes a Genkit instance based on provided configuration.
 * This factory function allows for creating user-specific or global clients
 * by dynamically providing API keys.
 */
import { genkit, GenkitOptions } from 'genkit';
import { googleAI, GoogleAIPluginOptions } from '@genkit-ai/googleai';

// Define the shape of our configuration options
interface GenkitConfigOptions {
  apiKey?: string;
}

/**
 * Creates and returns a Genkit instance.
 * @param {GenkitConfigOptions} [options] - Configuration options for Genkit.
 * @param {string} [options.apiKey] - An optional Google AI API key. If not provided,
 *   the plugin will use the default key from environment variables.
 * @returns A configured Genkit instance.
 */
export function getGenkit(options?: GenkitConfigOptions) {
  const googleAiPluginOptions: GoogleAIPluginOptions = {};
  if (options?.apiKey) {
    googleAiPluginOptions.apiKey = options.apiKey;
  }
  
  const genkitConfig: GenkitOptions = {
    plugins: [
      googleAI(googleAiPluginOptions),
    ],
    logSinks: [],
    traceSinks: [],
    defaultModel: 'googleai/gemini-1.5-flash-latest',
  };

  return genkit(genkitConfig);
}

// Export a default, globally configured instance for use in flows that don't need user keys.
export const ai = getGenkit();
