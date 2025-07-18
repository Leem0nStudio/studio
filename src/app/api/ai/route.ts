
import { NextRequest, NextResponse } from 'next/server';
import { generateStory, GenerateStoryInput } from '@/ai/flows/generate-story-flow';
import { improvePrompt, ImprovePromptInput } from '@/ai/flows/improve-prompt';
import { translateText, TranslateTextInput } from '@/ai/flows/translate-text-flow';
import { getAuth } from 'firebase-admin/auth';
import { genkit, googleAI } from 'genkit';
import { admin } from '@/lib/server/firebase-admin';

// Helper to get user's API key securely
async function getUserApiKey(uid: string): Promise<string | null> {
    if (!admin.apps.length) {
        throw new Error('Firebase Admin not initialized');
    }
    const db = admin.firestore();
    const userDoc = await db.collection('users').doc(uid).get();
    if (!userDoc.exists) {
        return null;
    }
    return userDoc.data()?.apiKey || null;
}

/**
 * This route handler acts as a central router for all AI-related text operations.
 * It now handles authentication and API key management on the server-side.
 */
export async function POST(req: NextRequest) {
  try {
    const authorization = req.headers.get('Authorization');
    if (!authorization?.startsWith('Bearer ')) {
        return NextResponse.json({ error: 'Unauthorized: Missing Authorization header.' }, { status: 401 });
    }
    const idToken = authorization.split('Bearer ')[1];
    
    if (!admin.apps.length) {
      return NextResponse.json({ error: 'Server configuration error' }, { status: 503 });
    }

    let decodedToken;
    try {
        decodedToken = await getAuth(admin.app()).verifyIdToken(idToken);
    } catch (error) {
        return NextResponse.json({ error: 'Unauthorized: Invalid token.' }, { status: 401 });
    }

    const { uid } = decodedToken;
    const apiKey = await getUserApiKey(uid);

    if (!apiKey) {
      return NextResponse.json({ error: 'Unauthorized', details: 'Google AI API key is required. Please set it in your profile.' }, { status: 401 });
    }
    
    // Configure a temporary Genkit instance with the user's key for this request
    const userAI = genkit({
      plugins: [googleAI({ apiKey })],
      logSinks: [],
      traceSinks: [],
      defaultModel: 'googleai/gemini-1.5-flash-latest',
    });

    const { action, payload } = await req.json();

    switch (action) {
      case 'generateStory':
        // Pass the user-specific AI instance in the context
        return NextResponse.json(await generateStory(payload as GenerateStoryInput, { ai: userAI }));
      
      case 'improvePrompt':
        return NextResponse.json(await improvePrompt(payload as ImprovePromptInput, { ai: userAI }));

      case 'translateText':
        return NextResponse.json(await translateText(payload as TranslateTextInput, { ai: userAI }));

      default:
        return NextResponse.json({ error: 'Invalid AI action' }, { status: 400 });
    }
  } catch (error: any) {
    console.error(`Error in /api/ai for action:`, error);
    return NextResponse.json(
      { error: 'Internal Server Error', details: error.message || 'An unknown error occurred' },
      { status: 500 }
    );
  }
}
