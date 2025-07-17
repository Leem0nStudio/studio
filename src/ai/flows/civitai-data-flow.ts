
'use server';

/**
 * @fileOverview A flow to fetch image generation metadata from a Civitai URL.
 * This flow now uses a direct and simplified approach based on the official Civitai API documentation.
 */

import { z } from 'zod';
import type { GenerationParameters } from '@/lib/types';

const CivitaiDataInputSchema = z.object({
  url: z.string().url('Please provide a valid Civitai URL.'),
});
export type CivitaiDataInput = z.infer<typeof CivitaiDataInputSchema>;

// The output schema remains the same, a structured GenerationParameters object.
export type CivitaiDataOutput = GenerationParameters;

/**
 * Extracts the image ID from a Civitai URL.
 * @param url The full Civitai URL.
 * @returns The image ID as a string, or null if not found.
 */
function extractImageId(url: string): string | null {
  try {
    const urlObj = new URL(url);
    // Matches URLs like /images/12345 or /images/12345?foo=bar
    const match = urlObj.pathname.match(/\/images\/(\d+)/);
    if (match && match[1]) {
      return match[1];
    }
    return null;
  } catch (e) {
    console.error("Invalid URL provided to extractImageId", e);
    return null;
  }
}

/**
 * Parses the raw 'meta' object from the API into our structured GenerationParameters type.
 * @param meta The raw meta object from the Civitai API.
 * @returns A structured GenerationParameters object.
 */
function parseMeta(meta: any): GenerationParameters {
    const loraRegex = /<lora:([^:]+):[\d.]+>/g;
    const loras = [];
    let match;
    
    // Ensure meta.prompt is a string before trying to execute regex on it.
    if (meta.prompt && typeof meta.prompt === 'string') {
        while ((match = loraRegex.exec(meta.prompt)) !== null) {
            loras.push(match[1]);
        }
    }
    
    return {
        prompt: meta.prompt || '',
        negativePrompt: meta.negativePrompt,
        seed: meta.seed ? String(meta.seed) : undefined,
        sampler: meta.sampler,
        cfgScale: meta.cfgScale,
        steps: meta.steps,
        clipSkip: meta.Clip ? Number(meta.Clip) : (meta.clipSkip ? Number(meta.clipSkip) : undefined),
        baseModel: meta.Model, // Use 'Model' from meta as it's more common
        loras: loras.length > 0 ? loras : undefined,
    };
}


/**
 * Orchestrates the fetching of generation data from a Civitai URL.
 * It directly queries the image endpoint and looks for the 'meta' property.
 * @param input The input object containing the Civitai URL.
 * @returns A Promise that resolves with the structured GenerationParameters.
 */
export async function getCivitaiData(input: CivitaiDataInput): Promise<CivitaiDataOutput> {
    const imageId = extractImageId(input.url);
    if (!imageId) {
         throw new Error("Could not extract an Image ID from the provided URL. Please use a direct image URL from Civitai (e.g., https://civitai.com/images/...).");
    }
    
    const imageApiUrl = `https://civitai.com/api/v1/images?imageId=${imageId}`;
    
    try {
        const response = await fetch(imageApiUrl, { 
            headers: { 'Content-Type': 'application/json' },
            next: { revalidate: 3600 } // Cache the response for 1 hour
        });

        if (!response.ok) {
            throw new Error(`Civitai API request failed with status: ${response.status}`);
        }

        const data = await response.json();
        const imageDetails = data?.items?.[0];

        if (imageDetails?.meta) {
            return parseMeta(imageDetails.meta);
        } else {
            // This is the most common failure point: the image exists but has no metadata saved.
            throw new Error("Could not retrieve generation metadata. The image, its post, or its model version may not have parameters saved on Civitai.");
        }

    } catch (error) {
        console.error("Error fetching or parsing Civitai data:", error);
        // Re-throw a more user-friendly error or the original one.
        if (error instanceof Error && error.message.startsWith("Could not retrieve")) {
            throw error;
        }
        throw new Error("An unexpected error occurred while trying to fetch data from Civitai. Please check the URL and try again.");
    }
}
