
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
    const match = urlObj.pathname.match(/\/images\/(\d+)/);
    if (match && match[1]) {
      return match[1];
    }
    return null;
  } catch (e) {
    return null;
  }
}

async function getPostIdFromImageId(imageId: string): Promise<string | null> {
    const imageApiUrl = `https://civitai.com/api/v1/images?imageId=${imageId}`;
    try {
        const response = await fetch(imageApiUrl, { headers: { 'Content-Type': 'application/json' } });
        if (!response.ok) return null;
        const data = await response.json();
        const imageDetails = data?.items?.[0];
        return imageDetails?.postId ? String(imageDetails.postId) : null;
    } catch (error) {
        console.error(`Failed to fetch post ID for image ${imageId}`, error);
        return null;
    }
}

async function getGenerationDataFromPostId(postId: string): Promise<GenerationParameters | null> {
    const postApiUrl = `https://civitai.com/api/v1/posts/${postId}`;
    try {
        const response = await fetch(postApiUrl, { headers: { 'Content-Type': 'application/json' } });
        if (!response.ok) return null;
        const data = await response.json();
        
        // The post itself might not have the params, but its model version does.
        const modelVersionId = data?.modelVersionId;
        if (!modelVersionId) {
             // Fallback to checking the first image in the post if modelVersionId isn't top-level
            const meta = data?.images?.[0]?.meta;
            if (!meta) return null;
            return parseMeta(meta, data?.model?.name);
        }

        const modelVersionApiUrl = `https://civitai.com/api/v1/model-versions/${modelVersionId}`;
        const modelVersionResponse = await fetch(modelVersionApiUrl, { headers: { 'Content-Type': 'application/json' } });
        if (!modelVersionResponse.ok) return null;
        
        const modelVersionData = await modelVersionResponse.json();
        const imageWithMeta = modelVersionData?.images?.find((img: any) => img.meta);

        if (!imageWithMeta || !imageWithMeta.meta) return null;
        
        return parseMeta(imageWithMeta.meta, modelVersionData.model?.name);
    } catch (error) {
        console.error(`Failed to fetch generation data for post ${postId}`, error);
        return null;
    }
}

function parseMeta(meta: any, modelName?: string): GenerationParameters {
    const loraRegex = /<lora:([^:]+):[\d.]+>/g;
    const loras = [];
    let match;
    while ((match = loraRegex.exec(meta.prompt)) !== null) {
        loras.push(match[1]);
    }
    
    return {
        prompt: meta.prompt || '',
        negativePrompt: meta.negativePrompt,
        seed: meta.seed ? String(meta.seed) : undefined,
        sampler: meta.sampler,
        cfgScale: meta.cfgScale,
        steps: meta.steps,
        clipSkip: meta.Clip ? Number(meta.Clip) : (meta.clipSkip ? Number(meta.clipSkip) : undefined),
        baseModel: modelName,
        loras: loras.length > 0 ? loras : undefined,
    };
}


export async function getCivitaiData(input: CivitaiDataInput): Promise<CivitaiDataOutput | null> {
    const imageId = extractImageId(input.url);
    if (!imageId) {
         throw new Error("Could not extract an Image ID from the provided URL. Please use a direct image URL from Civitai.");
    }
    
    const postId = await getPostIdFromImageId(imageId);
    if (!postId) {
        throw new Error("Could not find a Post ID for the given image. It might not be associated with a post.");
    }
    
    const generationData = await getGenerationDataFromPostId(postId);

    if (!generationData) {
        throw new Error("Could not retrieve generation metadata from the post. The post or its associated model version may not have parameters.");
    }
    
    return generationData;
}
