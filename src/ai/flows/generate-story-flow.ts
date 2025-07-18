
'use server';
/**
 * @fileOverview A Genkit flow for generating a character's story/biography.
 *
 * - generateStory - A function that handles the story generation process.
 * - GenerateStoryInput - The input type for the generateStory function.
 * - GenerateStoryOutput - The return type for the generateStory function.
 */
import {z} from 'zod';
import { generate } from 'genkit/ai';
import { googleAI } from '@genkit-ai/googleai';
import { gemini15Flash } from 'genkitx-googleai';


const GenerateStoryInputSchema = z.object({
  prompt: z.string().describe('The character prompt to generate a story from.'),
  characterName: z
    .string()
    .describe("The character's name to use in the story."),
  apiKey: z.string().optional().describe('The Google AI API key.'),
});
export type GenerateStoryInput = z.infer<typeof GenerateStoryInputSchema>;

const GenerateStoryOutputSchema = z.object({
  story: z
    .string()
    .describe('A creative and detailed biography for the character.'),
});
export type GenerateStoryOutput = z.infer<typeof GenerateStoryOutputSchema>;


export async function generateStory(
  input: GenerateStoryInput
): Promise<GenerateStoryOutput> {
  if (!input.apiKey) {
    throw new Error('Google AI API key is required.');
  }

  const result = await generate({
    model: gemini15Flash,
    config: {
        // Pass the key directly in the config
        apiKey: input.apiKey,
    },
    prompt: `You are a creative writer and storyteller. Based on the following character description, write a compelling and imaginative biography for them.

    The character's name is ${input.characterName}. Use this name in the story. Give them a rich backstory and a distinct personality. The story should be a few paragraphs long.

    Character Description: ${input.prompt}
    `,
    output: {
        schema: GenerateStoryOutputSchema,
    }
  });

  const output = result.output();

  if (!output) {
      throw new Error('Failed to generate story.');
  }
  return output;
}
