import {genkit, Genkit} from 'genkit';
import {googleAI, GoogleAIPluginParams} from '@genkit-ai/googleai';

const basePlugins: GoogleAIPluginParams[] = [googleAI()];

export function getAi(apiKey?: string): Genkit {
  const plugins = apiKey ? [googleAI({apiKey})] : basePlugins;

  return genkit({
    plugins,
    model: 'googleai/gemini-1.5-flash-latest',
  });
}
