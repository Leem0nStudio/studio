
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

// The output schema is the same as the one used for manual parameter analysis, plus the image URL.
const GetImageDataOutputSchema = z.object({
  prompt: z.string().nullable().describe("The main positive prompt."),
  negativePrompt: z.string().optional().nullable().describe("The negative prompt, if present."),
  seed: z.string().optional().nullable().describe("The generation seed, as a string."),
  sampler: z.string().optional().nullable().describe("The sampler used (e.g., Euler a, DPM++)."),
  cfgScale: z.number().optional().nullable().describe("The CFG Scale value."),
  steps: z.number().optional().nullable().describe("The number of generation steps."),
  clipSkip: z.number().optional().nullable().describe("The Clip Skip value."),
  baseModel: z.string().optional().nullable().describe("The base model used for generation."),
  loras: z.array(z.string()).optional().nullable().describe("A list of LoRAs or other embeddings used."),
  imageUrl: z.string().url().optional().nullable().describe("The URL of the image itself."),
}).describe("A structured object containing image generation parameters and the image URL.");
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
    prompt: `You are an expert at extracting information and using tools. Your task is to get the generation metadata and image URL for an image from a Civitai URL.

    1.  Analyze the user's URL: {{{url}}}
    2.  Extract the numerical image ID from the URL. The ID is the number that comes after "/images/". Ignore any other text or query parameters.
    3.  Use the 'fetchCivitaiImageMetadata' tool with the extracted ID.
    4.  From the tool's output, extract the main image URL from the top-level 'url' field and assign it to 'imageUrl'.
    5.  From the 'meta' object within the tool's output, extract the relevant fields: prompt, negativePrompt, seed, sampler, cfgScale, steps, clipSkip, and the base model (which is often under the 'Model' key).
    6.  For 'loras', map the 'resources' array from the tool output to a list of strings, using the 'name' property of each resource.
    7.  Ensure the final output strictly follows the required JSON schema, with keys in camelCase. Convert the seed to a string.
    8.  If the 'fetchCivitaiImageMetadata' tool returns an object with an 'error' key, or if it doesn't return any metadata, it is crucial that you still return a valid JSON object that satisfies the schema. In this error case, return an object where 'prompt' is an empty string ("") and other fields can be null. Do not fail.
    `,
});

const getImageDataFlow = ai.defineFlow(
    {
        name: 'getImageDataFlow',
        inputSchema: GetImageDataInputSchema,
        outputSchema: GetImageDataOutputSchema,
    },
    async (input) => {
        const { output } = await getImageDataPrompt(input);
        if (!output) {
            throw new Error("Analysis failed: The AI model did not return a valid object.");
        }

        // The AI is instructed to map Civitai's 'Model' to our 'baseModel'.
        // This is a fallback to ensure the output is consistent with our application's data types.
        if ((output as any).Model && !output.baseModel) {
            output.baseModel = (output as any).Model;
        }

        // The AI should handle this, but as a fallback, we can process resources here.
        if ((output as any).resources && !output.loras) {
            output.loras = (output as any).resources.map((r: any) => r.name).filter(Boolean);
        }

        return output;
    }
);

export async function getImageData(input: GetImageDataInput): Promise<GetImageDataOutput> {
    return getImageDataFlow(input);
}
