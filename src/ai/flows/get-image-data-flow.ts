
'use server';

/**
 * @fileOverview An AI flow to fetch image metadata from a Civitai URL.
 *
 * - getImageData - The function to call to fetch the data.
 * - GetImageDataInput - The input type for the function.
 * - GetImageDataOutput - The output type for the function.
 */

import { z } from 'zod';
import { getAiClient } from '@/ai/genkit';

const GetImageDataInputSchema = z.object({
  url: z.string().url().describe('The URL of the Civitai image page.'),
  apiKey: z.string(),
});
export type GetImageDataInput = z.infer<typeof GetImageDataInputSchema>;

// Defines the structured output we expect from the tool.
const GetImageDataOutputSchema = z.object({
  imageUrl: z.string().url().describe("The direct URL to the image file."),
  prompt: z.string().describe("The main positive prompt."),
  negativePrompt: z.string().optional().describe("The negative prompt, if present."),
  seed: z.number().or(z.string()).optional().transform(val => val ? String(val) : undefined).describe("The generation seed, as a string."),
  sampler: z.string().optional().describe("The sampler used (e.g., Euler a, DPM++)."),
  cfgScale: z.number().optional().describe("The CFG Scale value."),
  steps: z.number().optional().describe("The number of generation steps."),
  clipSkip: z.number().optional().describe("The Clip Skip value."),
  baseModel: z.string().optional().describe("The base model used for generation (e.g., SDXL, a custom model name)."),
  loras: z.array(z.string()).optional().describe("A list of LoRAs or other embeddings used."),
}).describe("A structured object containing image generation parameters and the image URL.");

export type GetImageDataOutput = z.infer<typeof GetImageDataOutputSchema>;

const promptSchema = z.object({
  url: z.string().url().describe('The URL of the Civitai image page.'),
});


export async function getImageData(
  input: GetImageDataInput
): Promise<GetImageDataOutput> {
    const ai = getAiClient(input.apiKey);

    const fetchCivitaiDataTool = ai.defineTool(
      {
        name: 'fetchCivitaiData',
        description: 'Fetches image generation metadata from the Civitai API using an image ID.',
        inputSchema: z.object({ imageId: z.string().describe("The unique numerical ID of the image on Civitai.") }),
        outputSchema: GetImageDataOutputSchema,
      },
      async (toolInput: { imageId: string }): Promise<GetImageDataOutput> => {
        try {
          const response = await fetch(`https://civitai.com/api/v1/images?imageId=${toolInput.imageId}`);
          if (!response.ok) {
            throw new Error(`Failed to fetch data for image ID ${toolInput.imageId}. Status: ${response.status}`);
          }
          const data = await response.json();
          const imageInfo = data.items[0]; // The data is nested in an 'items' array
    
          if (!imageInfo) {
            throw new Error(`No image data found for ID ${toolInput.imageId}.`);
          }
    
          const meta = imageInfo.meta || {};
          const loras = (meta.hashes ? Object.keys(meta.hashes).filter(h => h.startsWith('lora:')) : [])
                        .concat(meta.resources?.filter((r: any) => r.type === 'lora').map((r: any) => r.name) || []);
    
    
          return {
            imageUrl: imageInfo.url,
            prompt: meta.prompt || '',
            negativePrompt: meta.negativePrompt,
            seed: meta.seed,
            sampler: meta.sampler,
            cfgScale: meta.cfgScale,
            steps: meta.steps,
            clipSkip: meta.Clip_skip || meta.clipSkip, // Handle different casing
            baseModel: meta.Model || meta.model,
            loras: loras,
          };
        } catch (error) {
          console.error("An error occurred while fetching data:", error);
          throw error;
        }
      }
    );

    const getImageDataPrompt = ai.definePrompt({
        name: 'getImageDataPrompt',
        inputSchema: promptSchema,
        outputSchema: z.any(), // We let the tool define the output schema
        tools: [fetchCivitaiDataTool],
        model: 'googleai/gemini-1.5-flash-latest', // Specify the model to use
        prompt: `From the following URL, extract the image ID and use the fetchCivitaiData tool to get its metadata.

        URL: {{{url}}}
        `,
    });
    
    // Retry logic
    let attempts = 0;
    const maxAttempts = 3;
    const delay = 1000; // 1 second

    while (attempts < maxAttempts) {
        try {
            const { output } = await getImageDataPrompt(input);
            if (!output) {
                throw new Error("Analysis failed: The AI model did not return a valid object.");
            }
            return output;
        } catch (error: any) {
            attempts++;
            if (attempts >= maxAttempts || !error.message?.includes('503 Service Unavailable')) {
                throw error; // If it's not a 503 or we've run out of attempts, re-throw the error
            }
            console.log(`Attempt ${attempts} failed with 503. Retrying in ${delay}ms...`);
            await new Promise(res => setTimeout(res, delay));
        }
    }
    
    // This line should theoretically not be reached, but it's here for safety.
    throw new Error("Failed to get image data after multiple retries.");
}
