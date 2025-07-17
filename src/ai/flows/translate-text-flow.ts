
'use server';
/**
 * @fileOverview A Genkit flow for translating text to a specified language.
 *
 * - translateText - A function that handles the text translation process.
 * - TranslateTextInput - The input type for the translateText function.
 * - TranslateTextOutput - The return type for the translateText function.
 */
import {z} from 'zod';
import { ai } from '@/ai/genkit';

const TranslateTextInputSchema = z.object({
  text: z.string().describe('The text to be translated.'),
  targetLanguage: z
    .string()
    .describe('The target language for translation (e.g., "Spanish", "French", "Japanese").'),
  apiKey: z.string(),
});
export type TranslateTextInput = z.infer<typeof TranslateTextInputSchema>;

const TranslateTextOutputSchema = z.object({
  translatedText: z.string().describe('The translated text.'),
});
export type TranslateTextOutput = z.infer<typeof TranslateTextOutputSchema>;

const promptSchema = z.object({
  text: z.string().describe('The text to be translated.'),
  targetLanguage: z
    .string()
    .describe('The target language for translation (e.g., "Spanish", "French", "Japanese").'),
});

const translateTextPrompt = ai.definePrompt({
  name: 'translateTextPrompt',
  input: { schema: promptSchema },
  output: { schema: TranslateTextOutputSchema },
  model: 'googleai/gemini-1.5-flash-latest',
  prompt: `Translate the following text into {{{targetLanguage}}}.

    Text:
    {{{text}}}
    `,
});

export async function translateText(
  input: TranslateTextInput
): Promise<TranslateTextOutput> {
  const { apiKey, ...promptInput } = input;
  
  const { output } = await ai.generate({
      prompt: translateTextPrompt,
      input: promptInput,
      config: {
        model: 'googleai/gemini-1.5-flash-latest',
      },
  },
  {
    auth: apiKey,
  });

  if (!output) {
    throw new Error('Failed to translate text.');
  }

  return output;
}
