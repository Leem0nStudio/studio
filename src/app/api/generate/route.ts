
import { NextRequest, NextResponse } from 'next/server';
import type { GenerateImageInput } from '@/lib/types';
import { admin } from '@/lib/server/firebase-admin';
import { getAuth } from 'firebase-admin/auth';

/**
 * Validates the user's authentication token and returns their UID.
 * @param req The NextRequest object.
 * @returns The user's UID or null if unauthorized.
 */
async function getUserId(req: NextRequest): Promise<string | null> {
    if (!admin.apps.length) return null;
    const authorization = req.headers.get('Authorization');
    if (authorization?.startsWith('Bearer ')) {
        const idToken = authorization.split('Bearer ')[1];
        try {
            const decodedToken = await getAuth(admin.app()).verifyIdToken(idToken);
            return decodedToken.uid;
        } catch (error) {
            console.error('Error verifying auth token:', error);
            return null;
        }
    }
    return null;
}

/**
 * Fetches the user's Civitai API key from their profile.
 * @param uid The user's UID.
 * @returns The API key or null if not found.
 */
async function getUserCivitaiKey(uid: string): Promise<string | null> {
    if (!admin.apps.length) {
        throw new Error('Firebase Admin not initialized');
    }
    const db = admin.firestore();
    const userDoc = await db.collection('users').doc(uid).get();
    return userDoc.data()?.civitaiApiKey || null;
}

/**
 * Handles POST requests to initiate an image generation job with Civitai.
 * This acts as a secure proxy, using the user's API key stored on the server.
 */
export async function POST(req: NextRequest) {
    const userId = await getUserId(req);
    if (!userId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const civitaiApiKey = await getUserCivitaiKey(userId);
    if (!civitaiApiKey) {
        return NextResponse.json({ error: 'Civitai API key is required. Please set it in your profile.' }, { status: 401 });
    }

    try {
        const input: GenerateImageInput = await req.json();
        
        // Construct the webhook URL
        const protocol = req.headers.get('x-forwarded-proto') || 'http';
        const host = req.headers.get('host');
        const webhookUrl = `${protocol}://${host}/api/webhook/civitai`;

        const civitaiApiInput = {
            model: input.model,
            params: {
                prompt: input.prompt,
                negativePrompt: input.negativePrompt,
                width: input.width,
                height: input.height,
                cfgScale: input.cfgScale,
                steps: input.steps,
                quantity: input.quantity,
            },
            additionalNetworks: input.additionalNetworks,
            // Pass metadata in properties, which is more reliable than query params in webhooks
            properties: {
                userId: input.userId,
                presetId: input.presetId,
            },
            callbackUrl: webhookUrl
        };

        const response = await fetch('https://civitai.com/api/v1/jobs', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${civitaiApiKey}`,
            },
            body: JSON.stringify(civitaiApiInput),
        });

        if (!response.ok) {
            const errorData = await response.json();
            console.error('Civitai API Error:', errorData);
            return NextResponse.json({ error: 'Failed to create generation job with Civitai.', details: errorData }, { status: response.status });
        }

        const result = await response.json();
        
        return NextResponse.json({ 
            message: 'Image generation job started successfully.',
            token: result.token,
            jobs: result.jobs
        });

    } catch (error) {
        console.error('Error in /api/generate:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
