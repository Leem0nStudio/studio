
'use server';
/**
 * @fileOverview AI flow to refine a user-provided prompt for generating character art.
 *
 * - improvePrompt - The function to call to refine the prompt.
 * - ImprovePromptInput - The input type for the improvePrompt function.
 * - ImprovePromptOutput - The output type for the improvePrompt function.
 */

import {z} from 'zod';
import { generate } from 'genkit/ai';
import { gemini15Flash } from 'genkitx-googleai';


const ImprovePromptInputSchema = z.object({
  prompt: z
    .string()
    .describe('The prompt to be improved for generating character art.'),
  apiKey: z.string().optional().describe('The Google AI API key.'),
});
export type ImprovePromptInput = z.infer<typeof ImprovePromptInputSchema>;

const ImprovePromptOutputSchema = z.object({
  refinedPrompt: z
    .string()
    .describe('The refined prompt for generating character art.'),
});
export type ImprovePromptOutput = z.infer<typeof ImprovePromptOutputSchema>;


export async function improvePrompt(
  input: ImprovePromptInput
): Promise<ImprovePromptOutput> {
  if (!input.prompt?.trim()) {
    return { refinedPrompt: '' };
  }
  if (!input.apiKey) {
    throw new Error('Google AI API key is required.');
  }

  const result = await generate({
    model: gemini15Flash,
    config: {
        apiKey: input.apiKey,
    },
    prompt: `You are an expert prompt engineer specializing in refining prompts for character art generation.

    Your goal is to take the user-provided prompt and enhance it to produce the best possible image.
    Consider adding details about lighting, composition, art style (e.g., "digital painting", "cinematic", "concept art"), and more specific descriptive keywords. Make the prompt more vivid and detailed.

    Original Prompt: ${input.prompt}

    Refined Prompt:`,
    output: {
        schema: ImprovePromptOutputSchema,
    }
  });
  
  const output = result.output();

  if (output?.refinedPrompt) {
    return output;
  }
  return { refinedPrompt: '' };
}
