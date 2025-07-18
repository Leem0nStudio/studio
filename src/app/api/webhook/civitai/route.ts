
import { NextRequest, NextResponse } from 'next/server';
import { bucket, admin } from '@/lib/firebase-admin';
import { v4 as uuidv4 } from 'uuid';
import { doc, updateDoc, arrayUnion, getDoc } from 'firebase/firestore';
import type { Preset, CharacterImage } from '@/lib/types';
import { resolvePrompt } from '@/lib/prompt-resolver';


/**
 * This is the webhook endpoint that Civitai will call when an image generation job is complete.
 * It handles downloading the generated image, uploading it to Firebase Storage,
 * and then updating the corresponding character preset in Firestore with the new image URL.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // Civitai may send different event types. We only care about "completed" jobs.
    if (body.type !== 'completed') {
       console.log(`Webhook received non-completed event: ${body.type}`);
       return NextResponse.json({ message: 'Ignoring non-completed event' }, { status: 200 });
    }

    // The 'result' object contains the generated image URL and metadata
    const job = body.job;
    if (!job || !job.result || !job.result.url) {
      console.warn('Webhook received but no result URL found.', body);
      return NextResponse.json({ message: 'No result URL found' }, { status: 400 });
    }

    // The 'state' object contains the custom data we passed in the original request
    const state = job.state;
    if (!state || !state.presetId || !state.userId) {
        console.error('Webhook received without required state (presetId, userId).', state);
        return NextResponse.json({ error: 'Missing required state data' }, { status: 400 });
    }
    
    const { presetId, userId } = state;
    const imageUrl = job.result.url;

    // 1. Download the image from Civitai's temporary URL
    const response = await fetch(imageUrl);
    if (!response.ok) {
        throw new Error(`Failed to fetch image from Civitai: ${response.statusText}`);
    }
    const imageBuffer = Buffer.from(await response.arrayBuffer());

    // 2. Upload the image to Firebase Storage
    const filename = `generated/${userId}/${presetId}/${uuidv4()}.png`;
    const file = bucket.file(filename);

    await file.save(imageBuffer, {
        metadata: {
            contentType: 'image/png',
        },
    });

    // 3. Get a public URL for the image in our bucket
    const [publicUrl] = await file.getSignedUrl({
      action: 'read',
      expires: '03-01-2030', // A long-lived URL
    });

    // 4. Update the character preset in Firestore
    const db = admin.firestore();
    const presetRef = doc(db, 'presets', presetId);
    
    // Retrieve the existing preset to get its config
    const presetSnap = await getDoc(presetRef);
    if (!presetSnap.exists()) {
        throw new Error(`Preset with ID ${presetId} not found.`);
    }
    const presetData = presetSnap.data() as Preset;

    const newImage: CharacterImage = {
        url: publicUrl,
        // The config for this image is the base config of the preset
        config: presetData.baseConfig, 
        // We get the seed from the job result
        seed: String(job.result.seed) || '', 
        // Extract generation parameters from the webhook payload for storage
        generationParams: {
            prompt: job.result.prompt || resolvePrompt(presetData.baseConfig),
            negativePrompt: job.result.negativePrompt,
            seed: String(job.result.seed),
            sampler: job.result.sampler,
            cfgScale: job.result.cfgScale,
            steps: job.result.steps,
            clipSkip: job.result.clipSkip,
            baseModel: job.model,
        },
        // We can't determine NSFW status from the webhook, so we default to false.
        // This could be updated later with a moderation flow.
        isNsfw: false, 
    };

    // Use arrayUnion to add the new image to the 'images' array in Firestore
    await updateDoc(presetRef, {
        images: arrayUnion(newImage)
    });

    console.log(`Successfully added image to preset ${presetId}. URL: ${publicUrl}`);
    return NextResponse.json({ success: true, firebaseImageUrl: publicUrl });

  } catch (err: any) {
    console.error('Error in Civitai webhook:', err);
    return NextResponse.json({ error: 'Internal Server Error', details: err.message }, { status: 500 });
  }
}
