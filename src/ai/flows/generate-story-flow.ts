
'use server';
/**
 * @fileOverview A Genkit flow for generating a character's story/biography.
 *
 * - generateStory - A function that handles the story generation process.
 * - GenerateStoryInput - The input type for the generateStory function.
 * - GenerateStoryOutput - The return type for the generateStory function.
 */
import {z} from 'zod';
import { ai } from '@/ai/genkit';

const GenerateStoryInputSchema = z.object({
  prompt: z.string().describe('The character prompt to generate a story from.'),
  characterName: z
    .string()
    .describe("The character's name to use in the story."),
  apiKey: z.string(),
});
export type GenerateStoryInput = z.infer<typeof GenerateStoryInputSchema>;

const GenerateStoryOutputSchema = z.object({
  story: z
    .string()
    .describe('A creative and detailed biography for the character.'),
});
export type GenerateStoryOutput = z.infer<typeof GenerateStoryOutputSchema>;

const promptSchema = z.object({
  prompt: z.string().describe('The character prompt to generate a story from.'),
  characterName: z
    .string()
    .describe("The character's name to use in the story."),
});

const generateStoryPrompt = ai.definePrompt({
  name: 'generateStoryPrompt',
  input: { schema: promptSchema },
  output: { schema: GenerateStoryOutputSchema },
  model: 'googleai/gemini-1.5-flash-latest',
  prompt: `You are a creative writer and storyteller. Based on the following character description, write a compelling and imaginative biography for them.

    The character's name is {{{characterName}}}. Use this name in the story. Give them a rich backstory and a distinct personality. The story should be a few paragraphs long.

    Character Description: {{{prompt}}}
    `,
});

export async function generateStory(
  input: GenerateStoryInput
): Promise<GenerateStoryOutput> {
  const {apiKey, ...promptInput} = input;
  
  const {output} = await ai.generate(
    {
      prompt: generateStoryPrompt,
      input: promptInput,
      config: {
        model: 'googleai/gemini-1.5-flash-latest',
      },
    },
    {
      auth: apiKey,
    }
  );
  
  if (!output) {
    throw new Error('Failed to generate story.');
  }

  return output;
}
