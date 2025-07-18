
'use server';
/**
 * @fileOverview A Genkit flow for translating text to a specified language.
 * This flow creates a temporary AI client with the user-provided API key.
 *
 * - translateText - A function that handles the text translation process.
 * - TranslateTextInput - The input type for the translateText function.
 * - TranslateTextOutput - The return type for the translateText function.
 */
import {z} from 'zod';
import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/googleai';

const TranslateTextInputSchema = z.object({
  text: z.string().describe('The text to be translated.'),
  targetLanguage: z
    .string()
    .describe('The target language for translation (e.g., "Spanish", "French", "Japanese").'),
  apiKey: z.string().optional().describe('The Google AI API key.'),
});
export type TranslateTextInput = z.infer<typeof TranslateTextInputSchema>;

const TranslateTextOutputSchema = z.object({
  translatedText: z.string().describe('The translated text.'),
});
export type TranslateTextOutput = z.infer<typeof TranslateTextOutputSchema>;


export async function translateText(
  input: TranslateTextInput
): Promise<TranslateTextOutput> {
  if (!input.apiKey) {
    throw new Error('Google AI API key is required.');
  }

  // Create a temporary Genkit instance with the user-provided key
  const ai = genkit({
    plugins: [
      googleAI({ apiKey: input.apiKey }),
    ],
    logSinks: [],
    traceSinks: [],
  });

  const result = await ai.generate({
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
