
import { config } from 'dotenv';
config();

// The dev server for Genkit does not need to import flows directly.
// They are discovered and executed via the API route handler.
// Keeping this file clean prevents accidental bundling of server code into the client.

