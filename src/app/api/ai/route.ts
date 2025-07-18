
import { NextRequest, NextResponse } from 'next/server';
import { generateStory, GenerateStoryInput } from '@/ai/flows/generate-story-flow';
import { improvePrompt, ImprovePromptInput } from '@/ai/flows/improve-prompt';
import { translateText, TranslateTextInput } from '@/ai/flows/translate-text-flow';

/**
 * This route handler acts as a central router for all AI-related text operations.
 * It receives an 'action' and a 'payload' from the client, determines which
 * AI flow to execute, and forwards the request. This pattern centralizes
 * server-side logic and keeps client components clean.
 * It also handles API key validation before executing any flow.
 */
export async function POST(req: NextRequest) {
  try {
    const { action, payload } = await req.json();

    // All AI actions require a Google AI API key, passed in the payload.
    // This is a security and validation step.
    if (!payload.apiKey) {
      return NextResponse.json({ error: 'Unauthorized', details: 'Google AI API key is required.' }, { status: 401 });
    }

    // We can now remove the apiKey from the payload before passing it to the flows,
    // as they no longer need to handle it directly. The global genkit instance will use it.
    const { apiKey, ...flowPayload } = payload;
    
    switch (action) {
      case 'generateStory':
        return NextResponse.json(await generateStory(flowPayload as GenerateStoryInput));
      
      case 'improvePrompt':
        return NextResponse.json(await improvePrompt(flowPayload as ImprovePromptInput));

      case 'translateText':
        return NextResponse.json(await translateText(flowPayload as TranslateTextInput));

      default:
        return NextResponse.json({ error: 'Invalid AI action' }, { status: 400 });
    }
  } catch (error: any) {
    console.error(`Error in /api/ai for action:`, error);
    // Forward the actual error message from the flow if available
    return NextResponse.json(
      { error: 'Internal Server Error', details: error.message || 'An unknown error occurred' },
      { status: 500 }
    );
  }
}
