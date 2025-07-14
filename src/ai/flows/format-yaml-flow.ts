'use server';

/**
 * @fileOverview An AI flow to format raw text into structured YAML for a character data pack.
 *
 * - formatYaml - The function to call to format the text.
 * - FormatYamlInput - The input type for the formatYaml function.
 * - FormatYamlOutput - The output type for the formatYaml function.
 */

import {getAi} from '@/ai/genkit';
import {z} from 'genkit';

const FormatYamlInputSchema = z.object({
  text: z.string().describe('The raw text to be formatted into YAML.'),
  apiKey: z.string().optional().describe('The user provided Google AI API key.'),
});
export type FormatYamlInput = z.infer<typeof FormatYamlInputSchema>;

const FormatYamlOutputSchema = z.object({
  formattedYaml: z
    .string()
    .describe('The formatted YAML string, structured with categories and lists of options.'),
});
export type FormatYamlOutput = z.infer<typeof FormatYamlOutputSchema>;

export async function formatYaml(input: FormatYamlInput): Promise<FormatYamlOutput> {
  return formatYamlFlow(input);
}

const prompt = getAi().definePrompt({
  name: 'formatYamlPrompt',
  input: {schema: FormatYamlInputSchema},
  output: {schema: FormatYamlOutputSchema},
  prompt: `You are an expert YAML formatter. Your task is to convert raw, unstructured text into a valid YAML format for a character creator.

The YAML structure should be a key-value pair, where the key is the category name (e.g., "Hair Style", "Armor", "Fantasy Races") and the value is a list of options for that category.

- Identify distinct categories from the text.
- List all related items under the appropriate category.
- Ensure the output is only the raw YAML content, without any extra explanations or code blocks.
- If a key has spaces, it does not need to be quoted.

Example Input Text:
"some ideas for hairstyles: ponytail, bun, short hair. For armor maybe plate mail, leather, and chainmail. Also some fantasy races like elf, dwarf, orc."

Example Formatted YAML Output:
Hair Style:
  - ponytail
  - bun
  - short hair
Armor:
  - plate mail
  - leather
  - chainmail
Fantasy Races:
  - elf
  - dwarf
  - orc

Convert the following text into this YAML format.

Raw Text:
{{{text}}}
`,
});


const formatYamlFlow = getAi().defineFlow(
  {
    name: 'formatYamlFlow',
    inputSchema: FormatYamlInputSchema,
    outputSchema: FormatYamlOutputSchema,
  },
  async input => {
    const {output} = await getAi(input.apiKey).run(prompt(input));
    return output!;
  }
);
