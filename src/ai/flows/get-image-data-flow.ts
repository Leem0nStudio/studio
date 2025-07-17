
'use server';
/**
 * @fileOverview A utility flow to retrieve structured image generation data from a Civitai URL.
 *
 * - getImageData - The function to call with a Civitai URL.
 * - GetImageDataInput - The input type for the function.
 * - GetImageDataOutput - The output type for the function.
 */
import {z} from 'zod';
import type {GenerationParameters} from '@/lib/types';

// Define the input schema explicitly
const GetImageDataInputSchema = z.object({
    url: z.string().describe("The Civitai URL of the image page."),
    // apiKey is no longer needed for this flow as it doesn't use an LLM.
});
export type GetImageDataInput = z.infer<typeof GetImageDataInputSchema>;

// The output schema remains the same.
const GetImageDataOutputSchema = z.object({
  seed: z.string().optional().nullable().describe("The generation seed, as a string."),
  baseModel: z.string().optional().nullable().describe("The base model used for generation."),
  loras: z.array(z.string()).optional().nullable().describe("A list of LoRAs or other embeddings used."),
  imageUrl: z.string().url().optional().nullable().describe("The URL of the image itself."),
}).describe("A structured object containing key image generation parameters and the image URL.");
export type GetImageDataOutput = z.infer<typeof GetImageDataOutputSchema>;


/**
 * Fetches metadata for a single image from the Civitai API using its URL.
 * This function no longer uses an AI model and instead relies on direct parsing.
 * @param {GetImageDataInput} input - The object containing the Civitai URL.
 * @returns {Promise<GetImageDataOutput>} - A promise that resolves to the structured image data.
 */
export async function getImageData(input: GetImageDataInput): Promise<GetImageDataOutput> {
    const { url } = input;

    // 1. Extract the numerical image ID from the URL using a regular expression.
    const match = url.match(/civitai\.com\/images\/(\d+)/);
    const imageId = match ? match[1] : null;

    if (!imageId) {
        throw new Error("Could not extract a valid image ID from the provided URL.");
    }

    try {
        // 2. Fetch data directly from the correct Civitai API endpoint.
        const response = await fetch(`https://civitai.com/api/v1/images?imageId=${imageId}`);
        
        if (!response.ok) {
            throw new Error(`Failed to fetch data for image ID ${imageId}. Status: ${response.status}`);
        }

        const data = await response.json();
        
        // The API returns an array in the 'items' property.
        const imageData = data.items && data.items[0];

        if (!imageData) {
            throw new Error(`No image data found for ID ${imageId} in API response.`);
        }


        // 3. Parse the JSON response directly in TypeScript.
        const meta = imageData.meta || {};
        const resources = meta.resources || [];
        
        const output: GetImageDataOutput = {
            imageUrl: imageData.url || null,
            seed: meta.seed ? String(meta.seed) : null,
            baseModel: meta.Model || null,
            loras: resources.map((res: any) => res.name).filter(Boolean),
        };

        return GetImageDataOutputSchema.parse(output);

    } catch (error) {
        console.error("Error fetching or parsing Civitai data:", error);
        // Re-throw the error to be caught by the client-side caller.
        throw new Error(`An error occurred while fetching data: ${(error as Error).message}`);
    }
}
