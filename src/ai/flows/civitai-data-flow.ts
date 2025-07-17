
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


function parseMeta(meta: any, modelName?: string): GenerationParameters {
    const loraRegex = /<lora:([^:]+):[\d.]+>/g;
    const loras = [];
    let match;
    // The prompt might not exist in meta, handle that case.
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


export async function getCivitaiData(input: CivitaiDataInput): Promise<CivitaiDataOutput | null> {
    const imageId = extractImageId(input.url);
    if (!imageId) {
         throw new Error("Could not extract an Image ID from the provided URL. Please use a direct image URL from Civitai.");
    }
    
    const imageDetails = await getImageDetails(imageId);
    if (!imageDetails) {
        throw new Error("Could not retrieve details for the given image ID. The image may have been deleted.");
    }

    // Strategy 1: Check for metadata directly on the image object.
    if (imageDetails.meta) {
        return parseMeta(imageDetails.meta);
    }

    // Strategy 2: If no direct meta, try to find it via the associated post.
    if (imageDetails.postId) {
        const postData = await getPostData(String(imageDetails.postId));
        // A post can have multiple images, find the one with our ID and check its meta.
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

    // Strategy 3: If no post or post meta, try to find it via the model version on the image.
    if (imageDetails.modelVersionId) {
        const modelVersionData = await getModelVersionData(String(imageDetails.modelVersionId));
        const imageWithMeta = modelVersionData?.images?.find((img: any) => img.meta);
        if (imageWithMeta?.meta) {
            return parseMeta(imageWithMeta.meta, modelVersionData.model?.name);
        }
    }

    // If all strategies fail, we cannot find the metadata.
    throw new Error("Could not retrieve generation metadata. The image, its post, or its model version may not have parameters saved on Civitai.");
}
