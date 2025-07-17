
import { config } from 'dotenv';
config();

// The dev server needs to import the flows so that Genkit can discover them.
import './flows/format-yaml-flow';
import './flows/generate-story-flow';
import './flows/improve-prompt';
import './flows/translate-text-flow';
import './flows/analyze-image-parameters-flow';
import './flows/get-image-data-flow'; // Add new flow
import './flows/analyze-character-tags-flow';
