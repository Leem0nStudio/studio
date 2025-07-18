
import { NextRequest, NextResponse } from 'next/server';
import type { GenerateImageInput } from '@/lib/types';

/**
 * This is the API route handler for starting an image generation job with Civitai.
 * It receives the generation parameters from the client, constructs the request
 * for the Civitai API, and forwards it.
 */
export async function POST(req: NextRequest) {
  try {
    const input: GenerateImageInput = await req.json();

    // The webhook needs to know the public URL of the app to be called back.
    const webhookUrl = `${process.env.NEXT_PUBLIC_APP_URL}/api/webhook/civitai`;
    
    const civitaiApiKey = input.apiKey;

    if (!civitaiApiKey) {
      return NextResponse.json({ error: 'Civitai API key is not configured.' }, { status: 401 });
    }
    
    if (!input.model) {
        return NextResponse.json({ error: 'A model must be selected for image generation.' }, { status: 400 });
    }

    const requestBody = {
        model: input.model,
        quantity: input.quantity,
        input: {
            prompt: input.prompt,
            negativePrompt: input.negativePrompt,
            scheduler: 'EulerA',
            steps: input.steps,
            cfgScale: input.cfgScale,
            width: input.width,
            height: input.height,
            clipSkip: 2,
        },
        state: { 
            userId: input.userId,
            presetId: input.presetId
        },
        webhook: {
          url: webhookUrl,
          "send-on": ["started", "completed", "error"]
        },
        additionalNetworks: input.additionalNetworks,
    };

    const response = await fetch('https://civitai.com/api/v1/image-jobs', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${civitaiApiKey}`,
        },
        body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
        const errorBody = await response.json();
        console.error('Civitai API responded with an error:', errorBody);
        // Forward the error from Civitai to the client
        return NextResponse.json({ error: `Civitai API error: ${response.statusText}`, details: errorBody }, { status: response.status });
    }

    const result = await response.json();
    return NextResponse.json(result);

  } catch (error) {
    console.error('Error in /api/generate:', error);
    return NextResponse.json({ error: 'Internal Server Error', details: (error as Error).message }, { status: 500 });
  }
}
