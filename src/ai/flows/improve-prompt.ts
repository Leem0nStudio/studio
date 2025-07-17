
'use server';
/**
 * @fileOverview AI flow to refine a user-provided prompt for generating character art.
 *
 * - improvePrompt - The function to call to refine the prompt.
 * - ImprovePromptInput - The input type for the improvePrompt function.
 * - ImprovePromptOutput - The output type for the improvePrompt function.
 */

import {z} from 'zod';
import { ai } from '@/ai/genkit';

const ImprovePromptInputSchema = z.object({
  prompt: z
    .string()
    .describe('The prompt to be improved for generating character art.'),
  apiKey: z.string(),
});
export type ImprovePromptInput = z.infer<typeof ImprovePromptInputSchema>;

const ImprovePromptOutputSchema = z.object({
  refinedPrompt: z
    .string()
    .describe('The refined prompt for generating character art.'),
});
export type ImprovePromptOutput = z.infer<typeof ImprovePromptOutputSchema>;

const promptSchema = z.object({
    prompt: z
    .string()
    .describe('The prompt to be improved for generating character art.'),
});


const improvePromptPrompt = ai.definePrompt({
  name: 'improvePromptPrompt',
  input: { schema: promptSchema },
  output: { schema: ImprovePromptOutputSchema },
  model: 'googleai/gemini-1.5-flash-latest',
  prompt: `You are an expert prompt engineer specializing in refining prompts for character art generation.

    Your goal is to take the user-provided prompt and enhance it to produce the best possible image.
    Consider adding details about lighting, composition, art style (e.g., "digital painting", "cinematic", "concept art"), and more specific descriptive keywords. Make the prompt more vivid and detailed.

    Original Prompt: {{{prompt}}}

    Refined Prompt:`,
});

export async function improvePrompt(
  input: ImprovePromptInput
): Promise<ImprovePromptOutput> {
  if (!input.prompt?.trim()) {
    return { refinedPrompt: '' };
  }
  
  const { apiKey, ...promptInput } = input;
  
  const { output } = await ai.generate(
    {
      prompt: improvePromptPrompt,
      input: promptInput,
      config: {
        model: 'googleai/gemini-1.5-flash-latest',
      },
    },
    {
      auth: apiKey,
    }
  );
  
  // Handle cases where the model might return a null or empty response.
  // This ensures we always adhere to the output schema.
  if (output?.refinedPrompt) {
    return output;
  }
  
  return { refinedPrompt: '' };
}
