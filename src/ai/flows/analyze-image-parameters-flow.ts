
'use server';

/**
 * @fileOverview An AI flow to parse unstructured image generation data into a structured object.
 *
 * - analyzeImageParameters - The function to call to parse the text.
 * - AnalyzeImageParametersInput - The input type for the function.
 * - AnalyzeImageParametersOutput - The output type for the function.
 */

import {z} from 'zod';
import { getAiClient } from '@/ai/genkit';

const AnalyzeImageParametersInputSchema = z.object({
  text: z.string().describe('A block of text containing image generation parameters, potentially including prompts, seeds, samplers, etc.'),
  apiKey: z.string(),
});
export type AnalyzeImageParametersInput = z.infer<typeof AnalyzeImageParametersInputSchema>;

// We use the Zod schema to define the structure of our output.
const GenerationParametersSchema = z.object({
  prompt: z.string().describe("The main positive prompt."),
  negativePrompt: z.string().optional().describe("The negative prompt, if present."),
  seed: z.number().or(z.string()).optional().transform(val => val ? String(val) : undefined).describe("The generation seed, as a string."),
  sampler: z.string().optional().describe("The sampler used (e.g., Euler a, DPM++)."),
  cfgScale: z.number().optional().describe("The CFG Scale value."),
  steps: z.number().optional().describe("The number of generation steps."),
  clipSkip: z.number().optional().describe("The Clip Skip value."),
  baseModel: z.string().optional().describe("The base model used for generation (e.g., SDXL, a custom model name)."),
  loras: z.array(z.string()).optional().describe("A list of LoRAs or other embeddings used."),
}).describe("A structured object containing image generation parameters.");

export type AnalyzeImageParametersOutput = z.infer<typeof GenerationParametersSchema>;

const promptSchema = z.object({
  text: z.string().describe('A block of text containing image generation parameters, potentially including prompts, seeds, samplers, etc.'),
});

const analyzeParametersPromptDef = {
  name: 'analyzeImageParametersPrompt',
  inputSchema: promptSchema,
  outputSchema: GenerationParametersSchema,
  model: 'googleai/gemini-1.5-flash-latest',
  prompt: `You are an expert at parsing and structuring data. Your task is to analyze the following block of text, which contains parameters for an AI-generated image, and extract the specified fields into a structured JSON object.

- The keys in the JSON object must be in camelCase (e.g., 'prompt', 'negativePrompt', 'cfgScale', 'baseModel', 'loras').
- The positive prompt is usually the block of text that comes first, before any explicit labels like "Negative prompt:" or "Steps:". Identify and extract this as the 'prompt'.
- The negative prompt is usually labeled "Negative prompt".
- Other fields like "Seed", "CFG scale", "Steps", "Sampler", "Clip skip", and "baseModel" should be identified and their values extracted.
- The 'loras' field should be an array of strings, containing the names of any LoRAs or embeddings mentioned.
- Ensure numeric values are converted to numbers where appropriate (like steps, cfgScale, clipSkip).
- The seed value should be treated as a number initially.
- If a field is not present in the text, omit it from the final JSON object.

Here is the text to parse:
{{{text}}}
`,
};

export async function analyzeImageParameters(
  input: AnalyzeImageParametersInput
): Promise<AnalyzeImageParametersOutput> {
  const ai = getAiClient(input.apiKey);

  const analyzeParametersPrompt = ai.definePrompt(analyzeParametersPromptDef);

  const {output} = await analyzeParametersPrompt({text: input.text});
  if (!output) {
    throw new Error("Analysis failed: The AI model did not return a valid object.");
  }
  return output;
}
