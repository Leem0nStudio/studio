/**
 * @fileOverview A Genkit flow for generating a character's story/biography.
 *
 * - generateStory - A function that handles the story generation process.
 * - GenerateStoryInput - The input type for the generateStory function.
 * - GenerateStoryOutput - The return type for the generateStory function.
 */
import type { Genkit } from 'genkit';
import { z } from 'genkit/zod';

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


export function defineGenerateStoryFlow(ai: Genkit) {
    const prompt = ai.definePrompt({
        name: 'generateStoryPrompt',
        input: {schema: GenerateStoryInputSchema},
        output: {schema: GenerateStoryOutputSchema},
        prompt: `You are a creative writer and storyteller. Based on the following character description, write a compelling and imaginative biography for them.

    The character's name is {{{characterName}}}. Use this name in the story. Give them a rich backstory and a distinct personality. The story should be a few paragraphs long.

    Character Description: {{{prompt}}}
    `,
    });

    return ai.defineFlow(
        {
            name: 'generateStoryFlow',
            inputSchema: GenerateStoryInputSchema,
            outputSchema: GenerateStoryOutputSchema,
        },
        async (input) => {
            const {output} = await prompt(input);
            return output!;
        }
    );
}
