
'use server';
/**
 * @fileOverview An AI flow to analyze a character's configuration to generate tags and determine if it's NSFW.
 *
 * - analyzeCharacterTags - The function to call for analysis.
 * - AnalyzeCharacterTagsInput - The input type for the function.
 * - AnalyzeCharacterTagsOutput - The output type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';
import type {CharacterConfiguration} from '@/lib/types';

// The input is the full character configuration object.
const AnalyzeCharacterTagsInputSchema = z.custom<CharacterConfiguration>();
export type AnalyzeCharacterTagsInput = CharacterConfiguration;

// The output will contain a list of tags and a boolean for NSFW status.
const AnalyzeCharacterTagsOutputSchema = z.object({
  tags: z.array(z.string()).describe("A list of descriptive tags for the character, in lowercase. Include tags for gender, key apparel, and attributes."),
  isNsfw: z.boolean().describe("Set to true if the character's description or attributes contain sexually explicit or not-safe-for-work (NSFW) content."),
});
export type AnalyzeCharacterTagsOutput = z.infer<typeof AnalyzeCharacterTagsOutputSchema>;

const analyzeTagsPrompt = ai.definePrompt({
  name: 'analyzeCharacterTagsPrompt',
  inputSchema: AnalyzeCharacterTagsInputSchema,
  outputSchema: AnalyzeCharacterTagsOutputSchema,
  prompt: `You are an expert at content analysis and tagging. Your task is to analyze the following character configuration JSON and extract relevant tags, as well as determine if the content is NSFW.

- **Tag Generation:**
  - Generate a list of 5-10 descriptive, lowercase tags.
  - Tags should be based on the values in the JSON.
  - Include gender, key clothing items, hair color/style, and important attributes.
  - Example tags: "female", "long hair", "plate armor", "fantasy".

- **NSFW Detection:**
  - Carefully analyze all values.
  - Set 'isNsfw' to true if any attributes suggest nudity, sexually explicit themes, or are generally not safe for a work environment.
  - Pay attention to keywords like "bikini", "leotard", "thong", "cleavage", "underboob", "NSFW", etc.
  - If the content is safe, set 'isNsfw' to false.

Character Configuration:
\`\`\`json
{{{jsonStringify input}}}
\`\`\`
`,
});

const analyzeCharacterTagsFlow = ai.defineFlow(
  {
    name: 'analyzeCharacterTagsFlow',
    inputSchema: AnalyzeCharacterTagsInputSchema,
    outputSchema: AnalyzeCharacterTagsOutputSchema,
  },
  async (config) => {
    const {output} = await analyzeTagsPrompt(config);
    if (!output) {
      throw new Error("Analysis failed: The AI model did not return a valid object.");
    }
    return output;
  }
);


export async function analyzeCharacterTags(
  input: AnalyzeCharacterTagsInput
): Promise<AnalyzeCharacterTagsOutput> {
  return analyzeCharacterTagsFlow(input);
}
