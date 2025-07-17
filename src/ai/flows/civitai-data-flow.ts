
'use server';

/**
 * @fileOverview A flow to fetch image generation metadata from a Civitai URL.
 * This flow does NOT use AI. It directly calls the Civitai API.
 */

import { z } from 'zod';
import type { GenerationParameters } from '@/lib/types';

const CivitaiDataInputSchema = z.object({
  url: z.string().url('Please provide a valid Civitai URL.'),
});
export type CivitaiDataInput = z.infer<typeof CivitaiDataInputSchema>;

const CivitaiDataOutputSchema = z.custom<GenerationParameters>();
export type CivitaiDataOutput = z.infer<typeof CivitaiDataOutputSchema>;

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
    return null; // Invalid URL
  }
}

async function getModelVersionIdFromImageId(imageId: string): Promise<string | null> {
    const imageApiUrl = `https://civitai.com/api/v1/images?imageId=${imageId}`;
    try {
        const response = await fetch(imageApiUrl, { headers: { 'Content-Type': 'application/json' } });

        if (!response.ok) {
            return null; 
        }

        const data = await response.json();
        const imageDetails = data?.items?.[0];
        
        if (!imageDetails) {
            return null;
        }

        // The modelVersionId might be directly on the image, but in its meta, or even null.
        // We prioritize what's available, converting to string if found.
        const modelVersionId = imageDetails?.meta?.modelVersionId ?? imageDetails?.modelVersionId;
        
        return modelVersionId ? String(modelVersionId) : null;

    } catch (error) {
        console.error(`Failed to fetch model version ID for image ${imageId}`, error);
        return null;
    }
}

export async function getCivitaiData(input: CivitaiDataInput): Promise<CivitaiDataOutput | null> {
    const imageId = extractImageId(input.url);
    
    if (!imageId) {
         throw new Error("Could not extract an Image ID from the provided URL. Please use a direct image URL from Civitai.");
    }
    
    const modelVersionId = await getModelVersionIdFromImageId(imageId);

    if (!modelVersionId) {
        throw new Error("Could not find a 'modelVersionId' for the given image. It might not be associated with a model version.");
    }

    const modelVersionApiUrl = `https://civitai.com/api/v1/model-versions/${modelVersionId}`;

    const response = await fetch(modelVersionApiUrl, {
        headers: { 'Content-Type': 'application/json' },
    });

    if (!response.ok) {
        throw new Error(`Failed to fetch model version data from Civitai. Status: ${response.status}`);
    }

    const data = await response.json();
    
    // The first image in the list usually has the generation params
    const imageWithMeta = data?.images?.find((img: any) => img.meta);

    if (!imageWithMeta || !imageWithMeta.meta) {
        throw new Error("No generation metadata found for this model version on Civitai.");
    }

    const meta = imageWithMeta.meta;

    // Extract LoRAs from the prompt. Civitai meta doesn't list them separately.
    const loraRegex = /<lora:([^:]+):[\d.]+>/g;
    const loras = [];
    let match;
    // Use a while loop to capture all occurrences
    while ((match = loraRegex.exec(meta.prompt)) !== null) {
        loras.push(match[1]);
    }

    const output: GenerationParameters = {
        prompt: meta.prompt || '',
        negativePrompt: meta.negativePrompt,
        seed: meta.seed ? String(meta.seed) : undefined,
        sampler: meta.sampler,
        cfgScale: meta.cfgScale,
        steps: meta.steps,
        clipSkip: meta.Clip ? Number(meta.Clip) : (meta.clipSkip ? Number(meta.clipSkip) : undefined),
        baseModel: data.model?.name,
        loras: loras.length > 0 ? loras : undefined,
    };
    
    return output;
}
