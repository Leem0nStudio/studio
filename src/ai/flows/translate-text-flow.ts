/**
 * @fileOverview A Genkit flow for translating text to a specified language.
 *
 * - translateText - A function that handles the text translation process.
 * - TranslateTextInput - The input type for the translateText function.
 * - TranslateTextOutput - The return type for the translateText function.
 */
import type { Genkit } from 'genkit';
import { z } from 'genkit/zod';

const TranslateTextInputSchema = z.object({
  text: z.string().describe('The text to be translated.'),
  targetLanguage: z.string().describe('The target language for translation (e.g., "Spanish", "French", "Japanese").'),
});
export type TranslateTextInput = z.infer<typeof TranslateTextInputSchema>;

const TranslateTextOutputSchema = z.object({
  translatedText: z.string().describe('The translated text.'),
});
export type TranslateTextOutput = z.infer<typeof TranslateTextOutputSchema>;


export function defineTranslateTextFlow(ai: Genkit) {
    const prompt = ai.definePrompt({
        name: 'translateTextPrompt',
        input: {schema: TranslateTextInputSchema},
        output: {schema: TranslateTextOutputSchema},
        prompt: `Translate the following text into {{{targetLanguage}}}.

    Text:
    {{{text}}}
    `,
    });

    return ai.defineFlow(
        {
            name: 'translateTextFlow',
            inputSchema: TranslateTextInputSchema,
            outputSchema: TranslateTextOutputSchema,
        },
        async (input) => {
            const {output} = await prompt(input);
            return output!;
        }
    );
}
