
import { NextRequest, NextResponse } from 'next/server';
import { bucket, admin } from '@/lib/firebase-admin';
import { v4 as uuidv4 } from 'uuid';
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

    if (body.type !== 'completed') {
       console.log(`Webhook received non-completed event: ${body.type}`);
       return NextResponse.json({ message: 'Ignoring non-completed event' }, { status: 200 });
    }

    const job = body.job;
    if (!job || !job.result || !job.result.url) {
      console.warn('Webhook received but no result URL found.', body);
      return NextResponse.json({ message: 'No result URL found' }, { status: 400 });
    }

    const state = job.state;
    if (!state || !state.presetId || !state.userId) {
        console.error('Webhook received without required state (presetId, userId).', state);
        return NextResponse.json({ error: 'Missing required state data' }, { status: 400 });
    }
    
    const { presetId, userId } = state;
    const imageUrl = job.result.url;

    const response = await fetch(imageUrl);
    if (!response.ok) {
        throw new Error(`Failed to fetch image from Civitai: ${response.statusText}`);
    }
    const imageBuffer = Buffer.from(await response.arrayBuffer());

    if (!bucket) {
      throw new Error("Firebase Storage bucket is not available.");
    }
    const filename = `generated/${userId}/${presetId}/${uuidv4()}.png`;
    const file = bucket.file(filename);

    await file.save(imageBuffer, {
        metadata: {
            contentType: 'image/png',
        },
    });

    const [publicUrl] = await file.getSignedUrl({
      action: 'read',
      expires: '03-01-2030', // A long-lived URL
    });

    const db = admin.firestore();
    if (!db) {
      throw new Error("Firestore is not available.");
    }

    const presetRef = db.collection('presets').doc(presetId);
    
    const presetSnap = await presetRef.get();
    if (!presetSnap.exists()) {
        throw new Error(`Preset with ID ${presetId} not found.`);
    }
    const presetData = presetSnap.data() as Preset;

    const newImage: CharacterImage = {
        url: publicUrl,
        config: presetData.baseConfig, 
        seed: String(job.result.seed) || '', 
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
        isNsfw: false, 
    };

    await presetRef.update({
        images: admin.firestore.FieldValue.arrayUnion(newImage)
    });

    console.log(`Successfully added image to preset ${presetId}. URL: ${publicUrl}`);
    return NextResponse.json({ success: true, firebaseImageUrl: publicUrl });

  } catch (err: any) {
    console.error('Error in Civitai webhook:', err);
    return NextResponse.json({ error: 'Internal Server Error', details: err.message }, { status: 500 });
  }
}
