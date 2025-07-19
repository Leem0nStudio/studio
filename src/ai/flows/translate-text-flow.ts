
'use server';
/**
 * @fileOverview A Genkit flow for translating text to a specified language.
 *
 * - translateText - A function that handles the text translation process.
 * - TranslateTextInput - The input type for the translateText function.
 * - TranslateTextOutput - The return type for the translateText function.
 */
import {z} from 'zod';
import {ai} from '@/ai/genkit';
import { FlowContext, Flow } from 'genkit/flow';


const TranslateTextInputSchema = z.object({
  text: z.string().describe('The text to be translated.'),
  targetLanguage: z
    .string()
    .describe('The target language for translation (e.g., "Spanish", "French", "Japanese").'),
});
export type TranslateTextInput = z.infer<typeof TranslateTextInputSchema>;

const TranslateTextOutputSchema = z.object({
  translatedText: z.string().describe('The translated text.'),
});
export type TranslateTextOutput = z.infer<typeof TranslateTextOutputSchema>;


const translateTextFlow: Flow<typeof TranslateTextInputSchema, typeof TranslateTextOutputSchema> = ai.defineFlow(
    {
        name: 'translateTextFlow',
        inputSchema: TranslateTextInputSchema,
        outputSchema: TranslateTextOutputSchema,
    },
    async (input, context) => {
        const activeAI = context?.ai || ai;
        const result = await activeAI.generate({
            model: 'googleai/gemini-1.5-flash-latest',
            prompt: `Translate the following text into ${input.targetLanguage}.

            Text:
            ${input.text}
            `,
            output: {
                schema: TranslateTextOutputSchema,
            }
        });

        const output = result.output;

        if (!output) {
            throw new Error('Failed to translate text.');
        }
        return output;
    }
);


export async function translateText(
  input: TranslateTextInput,
  context?: FlowContext
): Promise<TranslateTextOutput> {
  return translateTextFlow(input, context);
}
