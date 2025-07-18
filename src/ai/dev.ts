
import { config } from 'dotenv';
config();

// The dev server needs to import the flows so that Genkit can discover them.
// Note: These are not directly called from the client anymore, but this ensures
// they are part of the build for the API route to use.
import './flows/generate-story-flow';
import './flows/improve-prompt';
import './flows/translate-text-flow';
