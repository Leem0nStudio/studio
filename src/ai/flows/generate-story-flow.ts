
'use server';
/**
 * @fileOverview A Genkit flow for generating a character's story/biography.
 *
 * - generateStory - A function that handles the story generation process.
 * - GenerateStoryInput - The input type for the generateStory function.
 * - GenerateStoryOutput - The return type for the generateStory function.
 */
import {z} from 'zod';
import {ai} from '@/ai/genkit';
import { FlowContext } from 'genkit/flow';

const GenerateStoryInputSchema = z.object({
  prompt: z.string().describe('The character prompt to generate a story from.'),
  characterName: z
    .string()
    .describe("The character's name to use in the story."),
});
export type GenerateStoryInput = z.infer<typeof GenerateStoryInputSchema>;

const GenerateStoryOutputSchema = z.object({
  story: z
    .string()
    .describe('A creative and detailed biography for the character.'),
});
export type GenerateStoryOutput = z.infer<typeof GenerateStoryOutputSchema>;

// This flow is defined once and uses the globally configured AI instance.
const generateStoryFlow = ai.defineFlow(
  {
    name: 'generateStoryFlow',
    inputSchema: GenerateStoryInputSchema,
    outputSchema: GenerateStoryOutputSchema,
  },
  async (input, context) => {
    const activeAI = context.ai || ai; // Use context-provided AI instance if available
    
    const result = await activeAI.generate({
      prompt: `You are a creative writer and storyteller. Based on the following character description, write a compelling and imaginative biography for them.

      The character's name is ${input.characterName}. Use this name in the story. Give them a rich backstory and a distinct personality. The story should be a few paragraphs long.

      Character Description: ${input.prompt}
      `,
      output: {
          schema: GenerateStoryOutputSchema,
      }
    });

    const output = result.output;
    if (!output) {
      throw new Error('Failed to generate story.');
    }
    return output;
  }
);


export async function generateStory(
  input: GenerateStoryInput,
  context?: FlowContext // Allow optional context to be passed
): Promise<GenerateStoryOutput> {
  return generateStoryFlow(input, context);
}
