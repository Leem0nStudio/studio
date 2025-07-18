
'use server';
/**
 * @fileOverview A Genkit flow for generating images via Civitai.
 * This flow does NOT use genkit, but instead calls the Civitai API directly.
 *
 * - generateImage - A function that handles the image generation request.
 * - GenerateImageInput - The input type for the generateImage function.
 * - GenerateImageOutput - The return type for the generateImage function.
 */
import type { GenerateImageInput, GenerateImageOutput } from '@/lib/types';


// This is an async function, not a flow, as it calls an external API directly.
export async function generateImage(input: GenerateImageInput): Promise<GenerateImageOutput> {
    
    const webhookUrl = `${process.env.NEXT_PUBLIC_APP_URL}/api/webhook/civitai`;
    
    const civitaiApiKey = input.apiKey;

    if (!civitaiApiKey) {
      throw new Error('Civitai API key is not configured.');
    }
    
    if (!input.model) {
        throw new Error("A model must be selected for image generation.");
    }

    const requestBody = {
        model: input.model,
        quantity: input.quantity,
        input: {
            prompt: input.prompt,
            negativePrompt: input.negativePrompt || '(deformed, mutated hands, bad quality, low quality, worst quality)',
            scheduler: 'EulerA',
            steps: input.steps,
            cfgScale: input.cfgScale,
            width: input.width,
            height: input.height,
            clipSkip: 2,
        },
        state: { 
            userId: input.userId,
            presetId: input.presetId
        },
        webhook: {
          url: webhookUrl,
          "send-on": ["started", "completed", "error"]
        },
        additionalNetworks: input.additionalNetworks,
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
