
'use server';
/**
 * @fileOverview An AI flow to retrieve structured image generation data and the image URL from a Civitai URL.
 *
 * - getImageData - The function to call with a Civitai URL.
 * - GetImageDataInput - The input type for the function.
 * - GetImageDataOutput - The output type for the function (matches GenerationParameters + imageUrl).
 */
import {z} from 'zod';
import {ai} from '@/ai/genkit';
import type {GenerationParameters} from '@/lib/types';

// Define the input schema explicitly
const GetImageDataInputSchema = z.object({
    url: z.string().describe("The Civitai URL of the image page."),
});
export type GetImageDataInput = z.infer<typeof GetImageDataInputSchema>;

// The output schema is now simplified to only include the desired fields.
const GetImageDataOutputSchema = z.object({
  seed: z.string().optional().nullable().describe("The generation seed, as a string."),
  baseModel: z.string().optional().nullable().describe("The base model used for generation."),
  loras: z.array(z.string()).optional().nullable().describe("A list of LoRAs or other embeddings used."),
  imageUrl: z.string().url().optional().nullable().describe("The URL of the image itself."),
}).describe("A structured object containing key image generation parameters and the image URL.");
export type GetImageDataOutput = z.infer<typeof GetImageDataOutputSchema>;


// Define a Tool for the AI to use. This tool fetches data from the Civitai API.
const fetchCivitaiImageMetadata = ai.defineTool(
    {
        name: 'fetchCivitaiImageMetadata',
        description: 'Fetches metadata for a single image from the Civitai API using its ID.',
        inputSchema: z.object({ id: z.string().describe('The numerical ID of the image on Civitai.') }),
        outputSchema: z.any(), // We'll let the main flow handle the final structuring.
    },
    async ({ id }) => {
        try {
            const response = await fetch(`https://civitai.com/api/v1/images/${id}`);
            if (!response.ok) {
                // Return an explicit error object so the AI knows the call failed.
                return { error: `Failed to fetch data for image ID ${id}. Status: ${response.status}` };
            }
            const data = await response.json();
            // Return the full data object, which includes 'url' and 'meta'.
            return data;
        } catch (error) {
            return { error: `An error occurred while fetching data: ${(error as Error).message}` };
        }
    }
);


const getImageDataPrompt = ai.definePrompt({
    name: 'getImageDataPrompt',
    inputSchema: GetImageDataInputSchema,
    outputSchema: GetImageDataOutputSchema,
    model: 'googleai/gemini-1.5-flash-latest',
    tools: [fetchCivitaiImageMetadata],
    prompt: `You are an expert at extracting specific information and using tools. Your task is to get only the seed, base model, LoRAs, and image URL for an image from a Civitai URL.

    1.  Analyze the user's URL: {{{url}}}
    2.  Extract the numerical image ID from the URL. The ID is the number that comes after "/images/". Ignore any other text or query parameters.
    3.  Use the 'fetchCivitaiImageMetadata' tool with the extracted ID.
    4.  From the tool's output, extract the main image URL from the top-level 'url' field and assign it to 'imageUrl'.
    5.  From the 'meta' object within the tool's output, extract ONLY the following fields:
        - 'seed': Convert this to a string.
        - The base model, which is often under the 'Model' key. Assign this to 'baseModel'.
        - 'resources': Map this array to a list of strings for the 'loras' field, using the 'name' property of each resource.
    6.  **DO NOT** extract prompt, negativePrompt, sampler, cfgScale, steps, or clipSkip. The final JSON object should only contain 'seed', 'baseModel', 'loras', and 'imageUrl'.
    7.  If the tool returns an error or a field is missing, return a valid JSON object where missing fields are null. Do not fail.
    `,
});

const getImageDataFlow = ai.defineFlow(
    {
        name: 'getImageDataFlow',
        inputSchema: GetImageDataInputSchema,
        outputSchema: GetImageDataOutputSchema,
    },
    async (input) => {
        const MAX_RETRIES = 3;
        let retries = 0;

        while (retries < MAX_RETRIES) {
            try {
                const { output } = await getImageDataPrompt(input);
                if (!output) {
                    throw new Error("Analysis failed: The AI model did not return a valid object.");
                }
                // Success! Return the output.
                return output;
            } catch (error: any) {
                retries++;
                const isServiceUnavailable = error.message?.includes('503') || error.message?.includes('Service Unavailable');
                
                // If we've exhausted retries or it's not a retryable error, throw it.
                if (retries >= MAX_RETRIES || !isServiceUnavailable) {
                    throw error;
                }
                
                // Wait for a short period before retrying.
                await new Promise(resolve => setTimeout(resolve, 1000 * retries)); // 1s, 2s, 3s
            }
        }
        
        // This should not be reached if the loop is correct, but acts as a final fallback.
        throw new Error("Failed to get image data after multiple retries.");
    }
);

export async function getImageData(input: GetImageDataInput): Promise<GetImageDataOutput> {
    return getImageDataFlow(input);
}
