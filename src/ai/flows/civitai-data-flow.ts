
'use server';

/**
 * @fileOverview A flow to fetch image generation metadata from a Civitai URL.
 * This flow implements multiple strategies to find the metadata, as Civitai's API
 * stores it in different places depending on the image type.
 */

import { z } from 'zod';
import type { GenerationParameters } from '@/lib/types';

const CivitaiDataInputSchema = z.object({
  url: z.string().url('Please provide a valid Civitai URL.'),
});
export type CivitaiDataInput = z.infer<typeof CivitaiDataInputSchema>;

const CivitaiDataOutputSchema = z.custom<GenerationParameters>();
export type CivitaiDataOutput = z.infer<typeof CivitaiDataOutputSchema>;

/**
 * Extracts the image ID from a Civitai URL.
 * @param url The full Civitai URL.
 * @returns The image ID as a string, or null.
 */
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

/**
 * Fetches the main details for a specific image ID from the API.
 * @param imageId The ID of the image to fetch.
 * @returns The image details object, or null if not found.
 */
async function getImageDetails(imageId: string): Promise<any | null> {
    const imageApiUrl = `https://civitai.com/api/v1/images?imageId=${imageId}`;
    try {
        const response = await fetch(imageApiUrl, { headers: { 'Content-Type': 'application/json' } });
        if (!response.ok) return null;
        const data = await response.json();
        return data?.items?.[0] || null;
    } catch (error) {
        console.error(`Failed to fetch details for image ${imageId}`, error);
        return null;
    }
}

/**
 * Fetches the HTML of the image page and parses it to find the modelVersionId.
 * This is a fallback for when the API doesn't return the needed data.
 * @param url The full Civitai URL of the image page.
 * @returns The model version ID as a string, or null.
 */
async function getModelVersionIdFromHtml(url: string): Promise<string | null> {
    try {
        const response = await fetch(url);
        if (!response.ok) return null;
        const html = await response.text();
        const match = html.match(/"modelVersionId":(\d+)/);
        return match && match[1] ? match[1] : null;
    } catch (error) {
        console.error('Failed to fetch or parse HTML for modelVersionId', error);
        return null;
    }
}


/**
 * Fetches the details for a specific post ID from the API.
 * @param postId The ID of the post to fetch.
 * @returns The post data object, or null if not found.
 */
async function getPostData(postId: string): Promise<any | null> {
    const postApiUrl = `https://civitai.com/api/v1/posts/${postId}`;
    try {
        const response = await fetch(postApiUrl, { headers: { 'Content-Type': 'application/json' } });
        if (!response.ok) return null;
        return await response.json();
    } catch (error) {
        console.error(`Failed to fetch data for post ${postId}`, error);
        return null;
    }
}

/**
 * Fetches the details for a specific model version ID from the API.
 * @param modelVersionId The ID of the model version to fetch.
 * @returns The model version data object, or null if not found.
 */
async function getModelVersionData(modelVersionId: string): Promise<any | null> {
    const modelVersionApiUrl = `https://civitai.com/api/v1/model-versions/${modelVersionId}`;
    try {
        const response = await fetch(modelVersionApiUrl, { headers: { 'Content-Type': 'application/json' } });
        if (!response.ok) return null;
        return await response.json();
    } catch (error) {
        console.error(`Failed to fetch data for model version ${modelVersionId}`, error);
        return null;
    }
}

/**
 * Parses the raw 'meta' object from the API into our structured GenerationParameters type.
 * @param meta The raw meta object.
 * @param modelName An optional model name to use as the base model.
 * @returns A structured GenerationParameters object.
 */
function parseMeta(meta: any, modelName?: string): GenerationParameters {
    const loraRegex = /<lora:([^:]+):[\d.]+>/g;
    const loras = [];
    let match;
    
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
        baseModel: modelName || meta.Model,
        loras: loras.length > 0 ? loras : undefined,
    };
}


/**
 * Orchestrates the fetching of generation data from a Civitai URL using a multi-strategy approach.
 * @param input The input object containing the Civitai URL.
 * @returns A Promise that resolves with the structured GenerationParameters or null.
 */
export async function getCivitaiData(input: CivitaiDataInput): Promise<CivitaiDataOutput | null> {
    const imageId = extractImageId(input.url);
    if (!imageId) {
         throw new Error("Could not extract an Image ID from the provided URL. Please use a direct image URL from Civitai.");
    }
    
    const imageDetails = await getImageDetails(imageId);
    
    // Strategy 1: Check for metadata directly on the image object.
    if (imageDetails?.meta) {
        return parseMeta(imageDetails.meta);
    }

    // Strategy 2: If no direct meta, try to find it via the associated post.
    if (imageDetails?.postId) {
        const postData = await getPostData(String(imageDetails.postId));
        
        // A post can have multiple images. Find the one with our ID and check its meta.
        const imageInPost = postData?.images?.find((img: any) => img.id === Number(imageId));
        if (imageInPost?.meta) {
            return parseMeta(imageInPost.meta, postData?.model?.name);
        }
        
        // If the specific image in the post has no meta, try the model version associated with the post.
        if (postData?.modelVersionId) {
             const modelVersionData = await getModelVersionData(String(postData.modelVersionId));
             const imageWithMeta = modelVersionData?.images?.find((img: any) => img.meta);
             if (imageWithMeta?.meta) {
                return parseMeta(imageWithMeta.meta, modelVersionData.model?.name);
             }
        }
    }

    // Strategy 3: Try to find the modelVersionId from the image details OR from HTML fallback
    let modelVersionId = imageDetails?.modelVersionId;
    if (!modelVersionId) {
        modelVersionId = await getModelVersionIdFromHtml(input.url);
    }

    if (modelVersionId) {
        const modelVersionData = await getModelVersionData(String(modelVersionId));
        // Find any image in the model version's gallery that has metadata.
        const imageWithMeta = modelVersionData?.images?.find((img: any) => img.meta);
        if (imageWithMeta?.meta) {
            // Use the model's name from this version data.
            return parseMeta(imageWithMeta.meta, modelVersionData.model?.name);
        }
    }

    // If all strategies fail, we cannot find the metadata.
    throw new Error("Could not retrieve generation metadata. The image, its post, or its model version may not have parameters saved on Civitai.");
}
