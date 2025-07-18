
'use server';
/**
 * @fileOverview A Genkit flow for generating images via Civitai.
 * This flow does NOT use genkit, but instead calls the Civitai API directly.
 *
 * - generateImage - A function that handles the image generation request.
 * - GenerateImageInput - The input type for the generateImage function.
 * - GenerateImageOutput - The return type for the generateImage function.
 */
import { z } from 'zod';
import { ai } from '@/ai/genkit';

const GenerateImageInputSchema = z.object({
  prompt: z.string().describe('The prompt for the image generation.'),
  negativePrompt: z.string().optional().describe('The negative prompt for the image generation.'),
  model: z.string().default('urn:air:sd1:checkpoint:civitai:4201@130072').describe('The model to use for generation.'),
  userId: z.string().describe('The ID of the user requesting the generation.'),
  presetId: z.string().describe('The ID of the character preset.'),
  apiKey: z.string().optional().describe('Optional Civitai API key if provided by the user.'),
});
export type GenerateImageInput = z.infer<typeof GenerateImageInputSchema>;

// The Civitai API returns a job token and a list of jobs.
const GenerateImageOutputSchema = z.object({
  token: z.string().describe('The token representing the generation job.'),
  jobs: z.array(z.any()).describe('An array of jobs started.'),
});
export type GenerateImageOutput = z.infer<typeof GenerateImageOutputSchema>;

// This is an async function, not a flow, as it calls an external API directly.
export async function generateImage(input: GenerateImageInput): Promise<GenerateImageOutput> {
    
    const webhookUrl = `${process.env.NEXT_PUBLIC_APP_URL}/api/webhook/civitai`;
    
    // Prioritize the user-provided key, fall back to the environment variable.
    const civitaiApiKey = input.apiKey || process.env.CIVITAI_API_KEY;

    if (!civitaiApiKey) {
      throw new Error('Civitai API key is not configured.');
    }

    const requestBody = {
        model: input.model,
        // We pass the user and preset IDs in the state so the webhook can use them
        state: { 
            userId: input.userId,
            presetId: input.presetId
        }, 
        webhook: {
          url: webhookUrl,
          "send-on": ["started", "completed", "error"]
        },
        params: {
          prompt: input.prompt,
          negativePrompt: input.negativePrompt || '(deformed, mutated hands, bad quality, low quality, worst quality)',
          scheduler: 'EulerA', // Using string value for schedulers now
          steps: 20,
          cfgScale: 7,
          width: 512,
          height: 768, // Defaulting to a more portrait-style aspect ratio
          clipSkip: 2,
        },
    };

    try {
        const response = await fetch('https://civitai.com/api/v1/image-jobs', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${civitaiApiKey}`,
            },
            body: JSON.stringify(requestBody),
        });

        if (!response.ok) {
            const errorBody = await response.json();
            console.error('Civitai API responded with an error:', errorBody);
            throw new Error(`Civitai API error: ${response.statusText}`);
        }

        const result = await response.json();
        return result;

    } catch (error) {
      console.error('Error calling Civitai API:', error);
      throw new Error('Failed to start image generation job with Civitai.');
    }
}
