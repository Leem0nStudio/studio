'use server';

/**
 * @fileOverview AI flow to refine a user-provided prompt for generating character art.
 *
 * - improvePrompt - The function to call to refine the prompt.
 * - ImprovePromptInput - The input type for the improvePrompt function.
 * - ImprovePromptOutput - The output type for the improvePrompt function.
 */

import {getAi} from '@/ai/genkit';
import {z} from 'genkit';

const ImprovePromptInputSchema = z.object({
  prompt: z
    .string()
    .describe('The prompt to be improved for generating character art.'),
  apiKey: z.string().optional().describe('The user provided Google AI API key.'),
});
export type ImprovePromptInput = z.infer<typeof ImprovePromptInputSchema>;

const ImprovePromptOutputSchema = z.object({
  refinedPrompt: z.string().describe('The refined prompt for generating character art.'),
});
export type ImprovePromptOutput = z.infer<typeof ImprovePromptOutputSchema>;

export async function improvePrompt(input: ImprovePromptInput): Promise<ImprovePromptOutput> {
  return improvePromptFlow(input);
}

const prompt = getAi().definePrompt({
  name: 'improvePromptPrompt',
  input: {schema: ImprovePromptInputSchema},
  output: {schema: ImprovePromptOutputSchema},
  prompt: `You are an expert prompt engineer specializing in refining prompts for character art generation.

  Your goal is to take the user-provided prompt and enhance it to produce the best possible image.
  Consider adding details about lighting, composition, art style (e.g., "digital painting", "cinematic", "concept art"), and more specific descriptive keywords. Make the prompt more vivid and detailed.

  Original Prompt: {{{prompt}}}

  Refined Prompt:`,
});

const improvePromptFlow = getAi().defineFlow(
  {
    name: 'improvePromptFlow',
    inputSchema: ImprovePromptInputSchema,
    outputSchema: ImprovePromptOutputSchema,
  },
  async input => {
    const {output} = await getAi(input.apiKey).run(prompt(input));
    return output!;
  }
);
