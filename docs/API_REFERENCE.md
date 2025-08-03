# API Reference

This document provides comprehensive documentation for all public APIs, endpoints, and server actions in the Character Engine application.

## Table of Contents

- [REST API Endpoints](#rest-api-endpoints)
- [AI Flows](#ai-flows)
- [Server Actions](#server-actions)
- [Authentication](#authentication)
- [Error Handling](#error-handling)

## REST API Endpoints

### Image Generation

#### POST `/api/generate`

Generates character images using AI models with customizable parameters.

**Request Body:**
```typescript
interface GenerateImageRequest {
  prompt: string;           // Character description prompt
  negativePrompt?: string;  // Optional negative prompt
  model: string;           // Model URN (e.g., "civitai:123456@1")
  userId: string;          // User identifier
  presetId: string;        // Preset identifier
  apiKey?: string;         // Optional user API key
  width: number;           // Image width (512-1024)
  height: number;          // Image height (512-1024)
  cfgScale: number;        // CFG scale (1-20)
  steps: number;           // Generation steps (20-50)
  quantity: number;        // Number of images (1-4)
  additionalNetworks?: Network[]; // Optional LoRA networks
}

interface Network {
  model: string;    // LoRA URN
  type: 'LoRA';
  strength: number; // Network strength (0.1-1.0)
}
```

**Response:**
```typescript
interface GenerateImageResponse {
  token: string;  // Generation token for tracking
  jobs: any[];    // Job details array
}
```

**Example Usage:**
```javascript
const response = await fetch('/api/generate', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    prompt: "A beautiful elven warrior with silver hair",
    model: "civitai:123456@1",
    userId: "user123",
    presetId: "preset456",
    width: 512,
    height: 768,
    cfgScale: 7,
    steps: 30,
    quantity: 1
  })
});

const result = await response.json();
console.log('Generation token:', result.token);
```

### Feed Management

#### GET `/api/feed`

Retrieves public posts from the community feed.

**Query Parameters:**
- `limit` (optional): Number of posts to retrieve (default: 20, max: 100)
- `offset` (optional): Pagination offset (default: 0)
- `nsfw` (optional): Include NSFW content ('true'/'false', default: 'false')

**Response:**
```typescript
interface FeedResponse {
  posts: PublicPost[];
  hasMore: boolean;
  total: number;
}

interface PublicPost {
  id: string;
  title: string;
  description?: string;
  imageUrl: string;
  originalPresetId: string;
  authorId: string;
  authorName: string;
  characterData: Preset;
  createdAt: FirebaseTimestamp;
  tags: string[];
  isNsfw: boolean;
}
```

#### POST `/api/feed`

Creates a new public post in the community feed.

**Request Body:**
```typescript
interface CreatePostRequest {
  title: string;
  description?: string;
  imageUrl: string;
  presetId: string;
  tags: string[];
  isNsfw: boolean;
}
```

### Presets Management

#### GET `/api/presets`

Retrieves user's character presets.

**Headers:**
- `Authorization: Bearer <firebase-token>`

**Response:**
```typescript
interface PresetsResponse {
  presets: Preset[];
}
```

#### POST `/api/presets`

Creates a new character preset.

#### PUT `/api/presets/:id`

Updates an existing character preset.

#### DELETE `/api/presets/:id`

Deletes a character preset.

## AI Flows

AI flows are server-side functions that handle AI-powered features using Google's Genkit framework.

### Generate Story Flow

Generates character biographies and backstories.

**Function:** `generateStory(input, context?)`

**Input Schema:**
```typescript
interface GenerateStoryInput {
  prompt: string;        // Character description
  characterName: string; // Character's name
}
```

**Output Schema:**
```typescript
interface GenerateStoryOutput {
  story: string; // Generated biography
}
```

**Example Usage:**
```typescript
import { generateStory } from '@/ai/flows/generate-story-flow';

const result = await generateStory({
  prompt: "A brave knight from the northern kingdoms",
  characterName: "Sir Aldric"
});

console.log(result.story);
```

### Improve Prompt Flow

Enhances and optimizes character prompts for better AI generation.

**Function:** `improvePrompt(input, context?)`

**Input Schema:**
```typescript
interface ImprovePromptInput {
  originalPrompt: string; // Original character prompt
  style?: string;         // Optional style preference
}
```

**Output Schema:**
```typescript
interface ImprovePromptOutput {
  improvedPrompt: string; // Enhanced prompt
  suggestions: string[];  // Additional suggestions
}
```

### Translate Text Flow

Translates text content to different languages.

**Function:** `translateText(input, context?)`

**Input Schema:**
```typescript
interface TranslateTextInput {
  text: string;      // Text to translate
  targetLanguage: string; // Target language code
  sourceLanguage?: string; // Optional source language
}
```

**Output Schema:**
```typescript
interface TranslateTextOutput {
  translatedText: string; // Translated content
  detectedLanguage?: string; // Detected source language
}
```

## Server Actions

Server actions are Next.js server-side functions for database operations.

### User Management

#### `createUserProfile(userData)`

Creates a new user profile in Firestore.

**Parameters:**
```typescript
interface CreateUserProfileData {
  uid: string;
  email: string;
  displayName?: string;
  photoURL?: string;
}
```

#### `updateUserProfile(uid, updates)`

Updates user profile information.

#### `getUserProfile(uid)`

Retrieves user profile data.

### Preset Management

#### `savePreset(preset)`

Saves a character preset to the database.

#### `deletePreset(presetId, userId)`

Deletes a user's preset.

#### `getPublicPresets(options?)`

Retrieves public presets for the community feed.

## Authentication

The application uses Firebase Authentication for user management.

### Supported Methods

- **Email/Password**: Traditional email and password authentication
- **Google OAuth**: Sign in with Google accounts
- **Anonymous**: Guest access with limited features

### Authentication Context

The `AuthContext` provides authentication state throughout the application:

```typescript
interface AuthContextType {
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
}
```

### Usage Example

```typescript
import { useAuth } from '@/lib/firebase';

function MyComponent() {
  const { user, signInWithGoogle, signOut } = useAuth();
  
  if (!user) {
    return <button onClick={signInWithGoogle}>Sign In</button>;
  }
  
  return (
    <div>
      <p>Welcome, {user.displayName}!</p>
      <button onClick={signOut}>Sign Out</button>
    </div>
  );
}
```

## Error Handling

### HTTP Status Codes

- `200`: Success
- `400`: Bad Request - Invalid input parameters
- `401`: Unauthorized - Authentication required
- `403`: Forbidden - Insufficient permissions
- `404`: Not Found - Resource doesn't exist
- `429`: Too Many Requests - Rate limit exceeded
- `500`: Internal Server Error - Server-side error

### Error Response Format

```typescript
interface ErrorResponse {
  error: {
    code: string;
    message: string;
    details?: any;
  };
  timestamp: string;
  path: string;
}
```

### Common Error Codes

- `INVALID_INPUT`: Request validation failed
- `UNAUTHORIZED`: Authentication token invalid or missing
- `QUOTA_EXCEEDED`: API quota or rate limit exceeded
- `MODEL_NOT_FOUND`: Requested AI model not available
- `GENERATION_FAILED`: Image generation process failed
- `INSUFFICIENT_CREDITS`: User has insufficient credits

### Error Handling Best Practices

```typescript
try {
  const response = await fetch('/api/generate', {
    method: 'POST',
    body: JSON.stringify(data)
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error.message);
  }
  
  const result = await response.json();
  return result;
} catch (error) {
  console.error('API Error:', error.message);
  // Handle error appropriately
}
```

## Rate Limits

- **Image Generation**: 10 requests per minute per user
- **AI Flows**: 20 requests per minute per user
- **Feed Operations**: 100 requests per minute per user
- **Authentication**: 5 attempts per minute per IP

## Webhooks

### Generation Complete Webhook

Endpoint: `/api/webhook/generation-complete`

Receives notifications when image generation is complete.

**Payload:**
```typescript
interface GenerationWebhook {
  token: string;
  status: 'completed' | 'failed';
  images?: string[];
  error?: string;
}
```

## SDK and Client Libraries

### JavaScript/TypeScript Client

```typescript
import { CharacterEngineClient } from '@/lib/client';

const client = new CharacterEngineClient({
  apiKey: 'your-api-key',
  baseUrl: 'https://your-domain.com'
});

// Generate image
const result = await client.generateImage({
  prompt: "A mystical forest guardian",
  model: "civitai:123456@1"
});

// Get feed
const feed = await client.getFeed({ limit: 10 });
```

This API reference covers all major endpoints and functionality. For additional examples and advanced usage patterns, see the [Examples Documentation](./EXAMPLES.md).