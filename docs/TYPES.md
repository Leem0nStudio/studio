# Type Definitions Documentation

This document provides comprehensive documentation for all TypeScript interfaces, types, and data structures used in the Character Engine application.

## Table of Contents

- [Core Types](#core-types)
- [Character Configuration Types](#character-configuration-types)
- [Image Generation Types](#image-generation-types)
- [User and Authentication Types](#user-and-authentication-types)
- [Preset and Data Pack Types](#preset-and-data-pack-types)
- [AI and Flow Types](#ai-and-flow-types)
- [UI Component Types](#ui-component-types)
- [Utility Types](#utility-types)

## Core Types

### CharacterOptions

Represents available options for character categories.

```typescript
export type CharacterOptions = {
  [category: string]: string[];
};

// Example:
const options: CharacterOptions = {
  "Hair Color": ["blonde", "brunette", "red", "black"],
  "Eye Color": ["blue", "green", "brown", "hazel"],
  "Clothing": ["dress", "armor", "casual", "formal"]
};
```

### CategoryOptions

Maps pack names to their available options.

```typescript
export type CategoryOptions = {
  [packName: string]: string[];
}

// Example:
const categoryOptions: CategoryOptions = {
  "Fantasy Pack": ["wizard", "warrior", "rogue"],
  "Modern Pack": ["casual", "business", "athletic"]
};
```

### GenderCharacterOptions

Organizes character options by gender categories.

```typescript
export type GenderCharacterOptions = {
  Common: CharacterOptions;    // Options available to all genders
  Male: CharacterOptions;      // Male-specific options
  Female: CharacterOptions;    // Female-specific options
};

// Example:
const genderOptions: GenderCharacterOptions = {
  Common: {
    "Hair Color": ["blonde", "brunette", "red"],
    "Eye Color": ["blue", "green", "brown"]
  },
  Male: {
    "Facial Hair": ["beard", "mustache", "goatee", "clean-shaven"]
  },
  Female: {
    "Makeup": ["natural", "glamorous", "gothic", "none"]
  }
};
```

### CharacterConfiguration

Represents a character's selected configuration options.

```typescript
export type CharacterConfiguration = {
  [category: string]: string | string[]; // Allow string or array for multi-select
};

// Example:
const config: CharacterConfiguration = {
  "Gender": "Female",
  "Hair Color": "blonde",
  "Eye Color": "blue",
  "Enhancer": ["detailed", "high quality"] // Multi-select category
};
```

## Character Configuration Types

### CharacterImage

Represents a generated character image with metadata.

```typescript
export interface CharacterImage {
  url: string;                           // Image URL
  config: CharacterConfiguration;        // Configuration used to generate
  seed: string;                          // Generation seed
  generationParams?: GenerationParameters; // Optional generation parameters
  isNsfw?: boolean;                      // NSFW flag for individual images
}

// Example:
const characterImage: CharacterImage = {
  url: "https://example.com/image.png",
  config: { "Gender": "Female", "Hair Color": "blonde" },
  seed: "12345",
  generationParams: {
    prompt: "A beautiful blonde woman",
    cfgScale: 7.5,
    steps: 30
  },
  isNsfw: false
};
```

### GenerationParameters

Stores AI generation parameters for reproducibility.

```typescript
export interface GenerationParameters {
  prompt: string;           // Main prompt
  negativePrompt?: string;  // Negative prompt
  seed?: string;           // Random seed
  sampler?: string;        // Sampling method
  cfgScale?: number;       // CFG scale
  steps?: number;          // Generation steps
  clipSkip?: number;       // CLIP skip
  baseModel?: string;      // Base model used
}

// Example:
const params: GenerationParameters = {
  prompt: "A fantasy warrior with silver armor",
  negativePrompt: "blurry, low quality",
  seed: "987654321",
  sampler: "DPM++ 2M Karras",
  cfgScale: 7.5,
  steps: 30,
  clipSkip: 1,
  baseModel: "SDXL"
};
```

## Image Generation Types

### GenerateImageInput

Input parameters for image generation API.

```typescript
export interface GenerateImageInput {
  prompt: string;                    // Character description prompt
  negativePrompt?: string;           // Optional negative prompt
  model: string;                     // Model URN (e.g., "civitai:123456@1")
  userId: string;                    // User identifier
  presetId: string;                  // Preset identifier
  apiKey?: string;                   // Optional user API key
  width: number;                     // Image width (512-1024)
  height: number;                    // Image height (512-1024)
  cfgScale: number;                  // CFG scale (1-20)
  steps: number;                     // Generation steps (20-50)
  quantity: number;                  // Number of images (1-4)
  additionalNetworks?: Network[];    // Optional LoRA networks
}
```

### GenerateImageOutput

Response from image generation API.

```typescript
export interface GenerateImageOutput {
  token: string;  // Generation token for tracking
  jobs: any[];    // Job details array
}
```

### Network

Represents a LoRA network configuration.

```typescript
export interface Network {
  model: string;    // LoRA URN
  type: 'LoRA';     // Network type (currently only LoRA supported)
  strength: number; // Network strength (0.1-1.0)
}

// Example:
const network: Network = {
  model: "civitai:123456@1",
  type: "LoRA",
  strength: 0.8
};
```

### CivitaiModel

Represents a model from Civitai platform.

```typescript
export interface CivitaiModel {
  name: string;                    // Model name
  urn: string;                     // Unique resource name
  coverImage: string;              // Cover image URL
  baseModel?: 'SD 1.5' | 'SDXL';  // Base model type
}

// Example:
const model: CivitaiModel = {
  name: "Realistic Vision",
  urn: "civitai:130072@145114",
  coverImage: "https://example.com/cover.jpg",
  baseModel: "SD 1.5"
};
```

### LoRA

Represents a LoRA (Low-Rank Adaptation) model.

```typescript
export interface LoRA {
  name: string;       // LoRA name
  urn: string;        // Unique resource name
  coverImage: string; // Cover image URL
}
```

### CustomResource

Represents a custom AI resource.

```typescript
export interface CustomResource {
  url: string;                      // Resource URL
  type: 'checkpoint' | 'lora';      // Resource type
  baseModel: 'SDXL' | 'SD 1.5';    // Compatible base model
  weight: number;                   // Resource weight/strength
}
```

## User and Authentication Types

### UserData

Extended user profile information.

```typescript
export interface UserData {
  uid: string;                    // Firebase user ID
  email: string;                  // User email
  displayName?: string;           // Display name
  photoURL?: string;              // Profile photo URL
  contentMode: 'sfw' | 'nsfw';    // Content preference
  apiKey?: string;                // External API key
  credits?: number;               // Available credits
  isPro?: boolean;                // Pro subscription status
  createdAt?: any;                // Account creation timestamp
  lastLogin?: any;                // Last login timestamp
}
```

### AuthContextType

Authentication context interface.

```typescript
export interface AuthContextType {
  user: User | null;              // Current Firebase user
  loading: boolean;               // Authentication loading state
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
}
```

## Preset and Data Pack Types

### Preset

Represents a saved character preset.

```typescript
export interface Preset {
  id?: string;                    // Unique preset ID
  userId?: string;                // Owner user ID
  name: string;                   // Preset name
  baseConfig: CharacterConfiguration; // Base configuration
  images: CharacterImage[];       // Generated images
  story?: string;                 // Character backstory
  collection?: string;            // Collection/category
  createdAt?: any;               // Creation timestamp
  updatedAt?: any;               // Last update timestamp
  isPublic?: boolean;            // Public visibility
  tags?: string[];               // Search tags
}

// Example:
const preset: Preset = {
  id: "preset_123",
  userId: "user_456",
  name: "Elven Warrior",
  baseConfig: {
    "Gender": "Female",
    "Race": "Elf",
    "Class": "Warrior"
  },
  images: [],
  story: "A brave elven warrior from the northern forests...",
  collection: "Fantasy Characters",
  tags: ["fantasy", "warrior", "elf"]
};
```

### DataPack

Represents a collection of character options.

```typescript
export interface DataPack {
  id?: string;           // Unique pack ID
  userId?: string;       // Creator user ID
  name: string;          // Pack name
  yamlContent: string;   // YAML configuration content
  type?: 'free' | 'premium'; // Pack type
  coverImage?: string;   // Cover image URL
  description?: string;  // Pack description
  version?: string;      // Pack version
  tags?: string[];       // Search tags
  downloadCount?: number; // Download statistics
  rating?: number;       // User rating
  createdAt?: any;       // Creation timestamp
  updatedAt?: any;       // Last update timestamp
}

// Example:
const dataPack: DataPack = {
  id: "pack_789",
  name: "Medieval Fantasy",
  yamlContent: `
categories:
  armor:
    - chainmail
    - plate armor
    - leather armor
  weapons:
    - sword
    - bow
    - staff
  `,
  type: "free",
  description: "Medieval fantasy character options",
  version: "1.0.0",
  tags: ["fantasy", "medieval", "armor"]
};
```

### PublicPost

Represents a post in the public community feed.

```typescript
export interface PublicPost {
  id?: string;                    // Unique post ID
  title: string;                  // Post title
  description?: string;           // Post description
  imageUrl: string;               // Featured image URL
  originalPresetId: string;       // Source preset ID
  authorId: string;               // Author user ID
  authorName: string;             // Author display name
  characterData: Preset;          // Embedded character data snapshot
  createdAt?: any;                // Creation timestamp (Firestore ServerTimestamp)
  tags: string[];                 // Search/category tags
  isNsfw: boolean;                // NSFW content flag
  likes?: number;                 // Like count
  views?: number;                 // View count
  featured?: boolean;             // Featured status
}
```

## AI and Flow Types

### GenerateStoryInput

Input for story generation AI flow.

```typescript
export interface GenerateStoryInput {
  prompt: string;        // Character description
  characterName: string; // Character's name
  style?: string;        // Optional writing style
  length?: 'short' | 'medium' | 'long'; // Story length
}
```

### GenerateStoryOutput

Output from story generation AI flow.

```typescript
export interface GenerateStoryOutput {
  story: string;         // Generated biography/story
  wordCount?: number;    // Story word count
  themes?: string[];     // Identified themes
}
```

### ImprovePromptInput

Input for prompt improvement AI flow.

```typescript
export interface ImprovePromptInput {
  originalPrompt: string;    // Original character prompt
  style?: string;            // Optional style preference
  targetLength?: number;     // Target prompt length
  includeNegative?: boolean; // Whether to generate negative prompt
}
```

### ImprovePromptOutput

Output from prompt improvement AI flow.

```typescript
export interface ImprovePromptOutput {
  improvedPrompt: string;    // Enhanced prompt
  negativePrompt?: string;   // Suggested negative prompt
  suggestions: string[];     // Additional suggestions
  improvements: string[];    // List of improvements made
}
```

### TranslateTextInput

Input for text translation AI flow.

```typescript
export interface TranslateTextInput {
  text: string;              // Text to translate
  targetLanguage: string;    // Target language code (e.g., 'es', 'fr', 'de')
  sourceLanguage?: string;   // Optional source language (auto-detect if not provided)
  preserveFormatting?: boolean; // Whether to preserve text formatting
}
```

### TranslateTextOutput

Output from text translation AI flow.

```typescript
export interface TranslateTextOutput {
  translatedText: string;        // Translated content
  detectedLanguage?: string;     // Detected source language
  confidence?: number;           // Translation confidence score
}
```

### GenkitConfigOptions

Configuration options for Genkit AI instance.

```typescript
export interface GenkitConfigOptions {
  apiKey?: string;           // Google AI API key
  model?: string;            // Default model to use
  temperature?: number;      // Generation temperature
  maxTokens?: number;        // Maximum tokens
  topP?: number;            // Top-p sampling
  topK?: number;            // Top-k sampling
}
```

## UI Component Types

### ButtonProps

Props for the Button component.

```typescript
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';
  size?: 'default' | 'sm' | 'lg' | 'icon';
  asChild?: boolean;
}
```

### ToastProps

Props for toast notifications.

```typescript
export interface ToastProps {
  title?: string;                    // Toast title
  description?: string;              // Toast description
  variant?: 'default' | 'destructive'; // Toast variant
  duration?: number;                 // Display duration in ms
  action?: React.ReactNode;          // Optional action button
  onOpenChange?: (open: boolean) => void; // Open state callback
}
```

### SliderProps

Props for the Slider component.

```typescript
export interface SliderProps {
  value?: number[];                  // Current value(s)
  onValueChange?: (value: number[]) => void; // Value change callback
  min?: number;                      // Minimum value
  max?: number;                      // Maximum value
  step?: number;                     // Step increment
  disabled?: boolean;                // Disabled state
  orientation?: 'horizontal' | 'vertical'; // Slider orientation
}
```

### BadgeProps

Props for the Badge component.

```typescript
export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'secondary' | 'destructive' | 'outline';
}
```

## Utility Types

### ApiResponse

Generic API response wrapper.

```typescript
export interface ApiResponse<T = any> {
  success: boolean;          // Request success status
  data?: T;                  // Response data
  error?: {                  // Error information
    code: string;
    message: string;
    details?: any;
  };
  timestamp: string;         // Response timestamp
  requestId?: string;        // Unique request identifier
}

// Usage example:
type UserResponse = ApiResponse<UserData>;
type PresetsResponse = ApiResponse<Preset[]>;
```

### PaginatedResponse

Response with pagination information.

```typescript
export interface PaginatedResponse<T> {
  items: T[];                // Array of items
  totalCount: number;        // Total number of items
  page: number;              // Current page number
  pageSize: number;          // Items per page
  hasNextPage: boolean;      // Whether more pages exist
  hasPreviousPage: boolean;  // Whether previous pages exist
}

// Usage example:
type PaginatedPresets = PaginatedResponse<Preset>;
type PaginatedPosts = PaginatedResponse<PublicPost>;
```

### ErrorResponse

Standardized error response format.

```typescript
export interface ErrorResponse {
  error: {
    code: string;            // Error code
    message: string;         // Human-readable error message
    details?: any;           // Additional error details
    field?: string;          // Field that caused the error (for validation)
  };
  timestamp: string;         // Error timestamp
  path: string;              // Request path that caused the error
  requestId?: string;        // Request identifier for debugging
}
```

### WebhookPayload

Generic webhook payload structure.

```typescript
export interface WebhookPayload<T = any> {
  event: string;             // Event name
  timestamp: string;         // Event timestamp
  data: T;                   // Event-specific data
  signature?: string;        // Webhook signature for verification
  version: string;           // Webhook version
}

// Usage example:
interface GenerationCompleteData {
  token: string;
  status: 'completed' | 'failed';
  images?: string[];
  error?: string;
}

type GenerationWebhook = WebhookPayload<GenerationCompleteData>;
```

### SearchFilters

Generic search and filter parameters.

```typescript
export interface SearchFilters {
  query?: string;            // Search query
  tags?: string[];           // Filter by tags
  category?: string;         // Filter by category
  isNsfw?: boolean;          // NSFW content filter
  dateFrom?: Date;           // Date range start
  dateTo?: Date;             // Date range end
  sortBy?: string;           // Sort field
  sortOrder?: 'asc' | 'desc'; // Sort order
  limit?: number;            // Result limit
  offset?: number;           // Result offset
}
```

### FileUpload

File upload metadata.

```typescript
export interface FileUpload {
  file: File;                // File object
  progress: number;          // Upload progress (0-100)
  status: 'pending' | 'uploading' | 'completed' | 'error'; // Upload status
  url?: string;              // Uploaded file URL
  error?: string;            // Error message if failed
  metadata?: {               // Additional metadata
    size: number;
    type: string;
    lastModified: number;
  };
}
```

## Type Guards and Utilities

### Type Guards

Utility functions to check types at runtime.

```typescript
// Check if value is a valid CharacterConfiguration
export function isCharacterConfiguration(value: any): value is CharacterConfiguration {
  return typeof value === 'object' && value !== null;
}

// Check if value is a Preset
export function isPreset(value: any): value is Preset {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof value.name === 'string' &&
    typeof value.baseConfig === 'object'
  );
}

// Check if value is a valid Network
export function isNetwork(value: any): value is Network {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof value.model === 'string' &&
    value.type === 'LoRA' &&
    typeof value.strength === 'number'
  );
}
```

### Utility Types

```typescript
// Make all properties optional
export type Partial<T> = {
  [P in keyof T]?: T[P];
};

// Pick specific properties
export type Pick<T, K extends keyof T> = {
  [P in K]: T[P];
};

// Omit specific properties
export type Omit<T, K extends keyof T> = Pick<T, Exclude<keyof T, K>>;

// Create type without ID fields (for creation)
export type CreatePreset = Omit<Preset, 'id' | 'userId' | 'createdAt' | 'updatedAt'>;
export type CreateDataPack = Omit<DataPack, 'id' | 'userId' | 'createdAt' | 'updatedAt'>;

// Update types (partial with required ID)
export type UpdatePreset = Partial<Preset> & { id: string };
export type UpdateDataPack = Partial<DataPack> & { id: string };
```

This comprehensive type documentation covers all the major interfaces and types used throughout the Character Engine application. These types ensure type safety and provide clear contracts for data structures and API interactions.