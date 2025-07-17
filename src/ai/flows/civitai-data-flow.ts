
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

function extractModelVersionId(url: string): string | null {
  try {
    const urlObj = new URL(url);
    const modelVersionId = urlObj.searchParams.get('modelVersionId');
    if (modelVersionId && /^\d+$/.test(modelVersionId)) {
      return modelVersionId;
    }
    return null;
  } catch (e) {
    return null; // Invalid URL
  }
}

export async function getCivitaiData(input: CivitaiDataInput): Promise<CivitaiDataOutput | null> {
    const modelVersionId = extractModelVersionId(input.url);

    if (!modelVersionId) {
        throw new Error("Could not find a 'modelVersionId' in the provided URL. Please use the URL from an image page on Civitai.");
    }

    const apiUrl = `https://civitai.com/api/v1/model-versions/${modelVersionId}`;

    const response = await fetch(apiUrl, {
        headers: { 'Content-Type': 'application/json' },
    });

    if (!response.ok) {
        throw new Error(`Failed to fetch data from Civitai. Status: ${response.status}`);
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
