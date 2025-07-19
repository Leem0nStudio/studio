
import { NextRequest, NextResponse } from 'next/server';
import { admin } from '@/lib/server/firebase-admin';
import type { Preset, CharacterImage } from '@/lib/types';

/**
 * This webhook is called by Civitai when an image generation job is complete.
 * It receives the generated image URL and updates the corresponding preset document in Firestore.
 */
export async function POST(req: NextRequest) {
    try {
        const body = await req.json();

        // Extract metadata from the 'properties' field in the webhook payload
        const userId = body.jobs?.[0]?.properties?.userId;
        const presetId = body.jobs?.[0]?.properties?.presetId;

        if (!userId || !presetId) {
            console.warn('Webhook received but missing userId or presetId in job properties:', body);
            // Still acknowledge receipt to prevent retries
            return NextResponse.json({ message: 'Webhook received, but missing properties.' });
        }

        // Check for job result and image URL
        const result = body.jobs?.[0]?.result;
        const imageUrl = result?.['data.url']; // Civitai sends url in this format
        if (!imageUrl) {
            console.warn('Webhook received but no image URL found:', body);
            // Still return 200 to acknowledge receipt and prevent retries for failed jobs
            return NextResponse.json({ message: 'Webhook received, no image URL.' });
        }
        
        if (!admin.apps.length) {
            throw new Error("Firebase Admin not initialized for webhook.");
        }
        const db = admin.firestore();

        const presetRef = db.collection('presets').doc(presetId);
        
        // Use a transaction to safely update the document
        await db.runTransaction(async (transaction) => {
            const presetDoc = await transaction.get(presetRef);
            if (!presetDoc.exists) {
                throw new Error(`Preset with ID ${presetId} not found.`);
            }

            const presetData = presetDoc.data() as Preset;
            
            // Security check: ensure the preset belongs to the user who initiated the job
            if (presetData.userId !== userId) {
                throw new Error(`User ${userId} is not authorized to update preset ${presetId}.`);
            }

            const newImage: CharacterImage = {
                url: imageUrl,
                config: presetData.baseConfig, // Or could be a more specific config if we pass it
                seed: result.seed || String(Math.floor(Math.random() * 10000000)),
                generationParams: result.params,
                isNsfw: result.nsfw,
            };
            
            const isPlaceholder = presetData.images.length === 1 && presetData.images[0].url.includes('placehold.co');
            const updatedImages = isPlaceholder ? [newImage] : [...presetData.images, newImage];
            
            transaction.update(presetRef, { images: updatedImages });
        });

        return NextResponse.json({ success: true, message: `Preset ${presetId} updated with new image.` });

    } catch (error: any) {
        console.error('Error in Civitai webhook:', error);
        return NextResponse.json({ error: 'Internal Server Error', details: error.message }, { status: 500 });
    }
}
