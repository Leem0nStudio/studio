
'use server';
/**
 * @fileOverview AI flow to refine a user-provided prompt for generating character art.
 *
 * - improvePrompt - The function to call to refine the prompt.
 * - ImprovePromptInput - The input type for the improvePrompt function.
 * - ImprovePromptOutput - The output type for the improvePrompt function.
 */

import {z} from 'zod';
import {ai} from '@/ai/genkit';
import { FlowContext, Flow } from 'genkit/flow';

const ImprovePromptInputSchema = z.object({
  prompt: z
    .string()
    .describe('The prompt to be improved for generating character art.'),
});
export type ImprovePromptInput = z.infer<typeof ImprovePromptInputSchema>;

const ImprovePromptOutputSchema = z.object({
  refinedPrompt: z
    .string()
    .describe('The refined prompt for generating character art.'),
});
export type ImprovePromptOutput = z.infer<typeof ImprovePromptOutputSchema>;

const improvePromptFlow: Flow<typeof ImprovePromptInputSchema, typeof ImprovePromptOutputSchema> = ai.defineFlow(
    {
        name: 'improvePromptFlow',
        inputSchema: ImprovePromptInputSchema,
        outputSchema: ImprovePromptOutputSchema,
    },
    async (input, context) => {
        const activeAI = context?.ai || ai;
        if (!input.prompt?.trim()) {
            return { refinedPrompt: '' };
        }
        const result = await activeAI.generate({
            model: 'googleai/gemini-1.5-flash-latest',
            prompt: `You are an expert prompt engineer specializing in refining prompts for character art generation.

            Your goal is to take the user-provided prompt and enhance it to produce the best possible image.
            Consider adding details about lighting, composition, art style (e.g., "digital painting", "cinematic", "concept art"), and more specific descriptive keywords. Make the prompt more vivid and detailed.

            Original Prompt: ${input.prompt}

            Refined Prompt:`,
            output: {
                schema: ImprovePromptOutputSchema,
            }
        });
        
        const output = result.output;

        if (output?.refinedPrompt) {
            return output;
        }
        return { refinedPrompt: '' };
    }
);


export async function improvePrompt(
  input: ImprovePromptInput,
  context?: FlowContext
): Promise<ImprovePromptOutput> {
    return improvePromptFlow(input, context);
}
