# Utility Functions Documentation

This document provides comprehensive documentation for all utility functions and helper libraries in the Character Engine application.

## Table of Contents

- [Core Utilities](#core-utilities)
- [Character Generation Utilities](#character-generation-utilities)
- [Firebase Utilities](#firebase-utilities)
- [Civitai Integration](#civitai-integration)
- [File and Image Utilities](#file-and-image-utilities)
- [Validation Utilities](#validation-utilities)
- [String and Text Utilities](#string-and-text-utilities)
- [Category and Icon Utilities](#category-and-icon-utilities)

## Core Utilities

### cn (Class Name Utility)

Combines and merges CSS class names using `clsx` and `tailwind-merge`.

**Location:** `src/lib/utils.ts`

```typescript
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
```

**Usage:**
```typescript
import { cn } from '@/lib/utils';

// Combine classes
const className = cn(
  'base-class',
  isActive && 'active-class',
  'additional-class'
);

// Merge conflicting Tailwind classes
const merged = cn('px-4 py-2', 'px-6'); // Results in 'py-2 px-6'

// With conditional classes
const buttonClass = cn(
  'btn',
  {
    'btn-primary': variant === 'primary',
    'btn-secondary': variant === 'secondary',
    'btn-disabled': disabled
  }
);
```

### isClient

Checks if code is running on the client side.

**Location:** `src/lib/utils.ts`

```typescript
export function isClient() {
  return typeof window !== 'undefined';
}
```

**Usage:**
```typescript
import { isClient } from '@/lib/utils';

if (isClient()) {
  // Client-side only code
  localStorage.setItem('key', 'value');
}
```

## Character Generation Utilities

### resolvePrompt

Resolves character configuration into a formatted prompt string.

**Location:** `src/lib/prompt-resolver.ts`

```typescript
export function resolvePrompt(
  config: CharacterConfiguration,
  options: CharacterOptions,
  customPromptParts?: string[]
): string
```

**Parameters:**
- `config`: Character configuration object
- `options`: Available character options
- `customPromptParts`: Optional custom prompt additions

**Returns:** Formatted prompt string

**Usage:**
```typescript
import { resolvePrompt } from '@/lib/prompt-resolver';

const config = {
  Gender: 'Female',
  'Hair Color': 'blonde',
  'Eye Color': 'blue',
  Clothing: 'dress'
};

const options = {
  Gender: ['Male', 'Female'],
  'Hair Color': ['blonde', 'brunette', 'red'],
  // ... other options
};

const prompt = resolvePrompt(config, options);
// Result: "Female, blonde hair, blue eyes, dress"

// With custom parts
const customPrompt = resolvePrompt(config, options, ['masterpiece', 'high quality']);
// Result: "Female, blonde hair, blue eyes, dress, masterpiece, high quality"
```

### Character Option Utilities

Functions for managing character options and configurations.

**Location:** `src/lib/common-character-options.ts`, `src/lib/male-character-options.ts`, `src/lib/female-character-options.ts`

```typescript
// Get merged character options
export function getMergedCharacterOptions(
  baseOptions: CharacterOptions,
  genderOptions: CharacterOptions,
  dataPacks: DataPack[]
): CharacterOptions

// Validate character configuration
export function validateCharacterConfig(
  config: CharacterConfiguration,
  availableOptions: CharacterOptions
): boolean

// Get default character configuration
export function getDefaultCharacterConfig(): CharacterConfiguration
```

**Usage:**
```typescript
import { getMergedCharacterOptions, getDefaultCharacterConfig } from '@/lib/common-character-options';

const mergedOptions = getMergedCharacterOptions(
  commonOptions,
  femaleOptions,
  userDataPacks
);

const defaultConfig = getDefaultCharacterConfig();
```

## Firebase Utilities

### Firebase Admin Utilities

Server-side Firebase administration functions.

**Location:** `src/lib/firebase-admin.ts`

```typescript
import { getApps, initializeApp, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

// Initialize Firebase Admin
export function initializeFirebaseAdmin()

// Get admin Firestore instance
export function getAdminFirestore()
```

### Server Actions

Server-side database operations using Firebase Admin.

**Location:** `src/lib/server/actions.ts`

```typescript
// User management
export async function createUserProfile(userData: CreateUserProfileData): Promise<void>
export async function updateUserProfile(uid: string, updates: Partial<UserData>): Promise<void>
export async function getUserProfile(uid: string): Promise<UserData | null>

// Preset management
export async function savePreset(preset: Preset): Promise<string>
export async function deletePreset(presetId: string, userId: string): Promise<void>
export async function getUserPresets(userId: string): Promise<Preset[]>

// Data pack management
export async function saveDataPack(dataPack: DataPack): Promise<string>
export async function getPublicDataPacks(): Promise<DataPack[]>
export async function getUserDataPacks(userId: string): Promise<DataPack[]>

// Public feed management
export async function createPublicPost(post: Omit<PublicPost, 'id' | 'createdAt'>): Promise<string>
export async function getPublicFeed(options?: FeedOptions): Promise<PublicPost[]>
```

**Usage:**
```typescript
import { createUserProfile, savePreset } from '@/lib/server/actions';

// Create user profile
await createUserProfile({
  uid: 'user123',
  email: 'user@example.com',
  displayName: 'John Doe'
});

// Save preset
const presetId = await savePreset({
  name: 'My Character',
  baseConfig: { Gender: 'Female' },
  images: [],
  userId: 'user123'
});
```

## Civitai Integration

### Civitai Helper

Utilities for interacting with Civitai API and resources.

**Location:** `src/lib/civitai-helper.ts`

```typescript
// Parse Civitai URN
export function parseCivitaiUrn(urn: string): { modelId: string; versionId: string } | null

// Format model URN
export function formatModelUrn(modelId: string, versionId: string): string

// Validate Civitai URN format
export function isValidCivitaiUrn(urn: string): boolean
```

**Usage:**
```typescript
import { parseCivitaiUrn, formatModelUrn, isValidCivitaiUrn } from '@/lib/civitai-helper';

// Parse URN
const parsed = parseCivitaiUrn('civitai:123456@789');
// Result: { modelId: '123456', versionId: '789' }

// Format URN
const urn = formatModelUrn('123456', '789');
// Result: 'civitai:123456@789'

// Validate URN
const isValid = isValidCivitaiUrn('civitai:123456@789'); // true
```

### Civitai Models

Functions for fetching and managing Civitai models.

**Location:** `src/lib/civitai-models.ts`

```typescript
// Fetch popular models
export async function getPopularModels(
  baseModel?: 'SD 1.5' | 'SDXL',
  limit?: number
): Promise<CivitaiModel[]>

// Search models
export async function searchModels(
  query: string,
  options?: SearchOptions
): Promise<CivitaiModel[]>

// Get model details
export async function getModelDetails(modelId: string): Promise<CivitaiModel | null>

// Cache model information
export function cacheModelInfo(model: CivitaiModel): void
export function getCachedModelInfo(urn: string): CivitaiModel | null
```

### Civitai LoRAs

Functions for managing LoRA models from Civitai.

**Location:** `src/lib/civitai-loras.ts`

```typescript
// Fetch popular LoRAs
export async function getPopularLoras(limit?: number): Promise<LoRA[]>

// Search LoRAs
export async function searchLoras(query: string): Promise<LoRA[]>

// Get LoRA details
export async function getLoraDetails(loraId: string): Promise<LoRA | null>
```

**Usage:**
```typescript
import { getPopularModels, searchLoras } from '@/lib/civitai-models';

// Get popular SDXL models
const models = await getPopularModels('SDXL', 10);

// Search for anime LoRAs
const animeLoras = await searchLoras('anime');
```

## File and Image Utilities

### PNG Metadata Extraction

Extract metadata from PNG images generated by AI tools.

**Location:** `src/hooks/usePngMetadata.ts`

```typescript
export interface PngMetadata {
  prompt?: string;
  negativePrompt?: string;
  seed?: string;
  cfgScale?: number;
  steps?: number;
  model?: string;
  sampler?: string;
  [key: string]: any;
}

export function extractPngMetadata(file: File): Promise<PngMetadata | null>
```

**Usage:**
```typescript
import { extractPngMetadata } from '@/hooks/usePngMetadata';

const handleFileUpload = async (file: File) => {
  if (file.type === 'image/png') {
    const metadata = await extractPngMetadata(file);
    if (metadata) {
      console.log('Prompt:', metadata.prompt);
      console.log('Steps:', metadata.steps);
    }
  }
};
```

### File Validation

Utilities for validating uploaded files.

```typescript
// Validate file type
export function isValidImageType(file: File): boolean {
  const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
  return validTypes.includes(file.type);
}

// Validate file size
export function isValidFileSize(file: File, maxSizeMB: number = 10): boolean {
  const maxSizeBytes = maxSizeMB * 1024 * 1024;
  return file.size <= maxSizeBytes;
}

// Get file extension
export function getFileExtension(filename: string): string {
  return filename.split('.').pop()?.toLowerCase() || '';
}

// Generate unique filename
export function generateUniqueFilename(originalName: string): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2);
  const extension = getFileExtension(originalName);
  return `${timestamp}_${random}.${extension}`;
}
```

## Validation Utilities

### Form Validation

Common validation functions for forms and user input.

```typescript
// Email validation
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// Password strength validation
export function validatePasswordStrength(password: string): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];
  
  if (password.length < 8) {
    errors.push('Password must be at least 8 characters long');
  }
  
  if (!/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }
  
  if (!/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }
  
  if (!/\d/.test(password)) {
    errors.push('Password must contain at least one number');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
}

// URL validation
export function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

// Preset name validation
export function validatePresetName(name: string): {
  isValid: boolean;
  error?: string;
} {
  if (!name.trim()) {
    return { isValid: false, error: 'Preset name is required' };
  }
  
  if (name.length > 50) {
    return { isValid: false, error: 'Preset name must be 50 characters or less' };
  }
  
  if (!/^[a-zA-Z0-9\s\-_]+$/.test(name)) {
    return { isValid: false, error: 'Preset name contains invalid characters' };
  }
  
  return { isValid: true };
}
```

## String and Text Utilities

### Text Processing

Utilities for processing and formatting text content.

```typescript
// Truncate text with ellipsis
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength - 3) + '...';
}

// Capitalize first letter
export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
}

// Convert to title case
export function toTitleCase(text: string): string {
  return text.replace(/\w\S*/g, (txt) => 
    txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase()
  );
}

// Slugify text for URLs
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '') // Remove special characters
    .replace(/[\s_-]+/g, '-') // Replace spaces and underscores with hyphens
    .replace(/^-+|-+$/g, ''); // Remove leading/trailing hyphens
}

// Extract hashtags from text
export function extractHashtags(text: string): string[] {
  const hashtagRegex = /#[a-zA-Z0-9_]+/g;
  return text.match(hashtagRegex) || [];
}

// Clean and format prompt text
export function cleanPrompt(prompt: string): string {
  return prompt
    .replace(/\s+/g, ' ') // Replace multiple spaces with single space
    .replace(/,\s*,/g, ',') // Remove duplicate commas
    .replace(/^\s*,|,\s*$/g, '') // Remove leading/trailing commas
    .trim();
}
```

### Internationalization Utilities

Text processing for internationalization support.

**Location:** `src/lib/i18n.tsx`

```typescript
// Translation function type
export type TranslationFunction = (key: string, options?: any) => string;

// Get browser language
export function getBrowserLanguage(): string {
  return navigator.language || 'en';
}

// Format date for locale
export function formatDateForLocale(date: Date, locale: string = 'en'): string {
  return new Intl.DateTimeFormat(locale).format(date);
}

// Format number for locale
export function formatNumberForLocale(number: number, locale: string = 'en'): string {
  return new Intl.NumberFormat(locale).format(number);
}

// Pluralization helper
export function pluralize(count: number, singular: string, plural?: string): string {
  if (count === 1) return singular;
  return plural || `${singular}s`;
}
```

## Category and Icon Utilities

### Category Icon Mapping

Maps category names to appropriate icons.

**Location:** `src/lib/get-category-icon.ts`

```typescript
import { LucideIcon } from 'lucide-react';

export function getCategoryIcon(category: string): LucideIcon {
  // Returns appropriate Lucide icon for category
}

export function getCategoryColor(category: string): string {
  // Returns color class for category
}

export const CATEGORY_ICONS: Record<string, LucideIcon> = {
  'Hair': Hair,
  'Eyes': Eye,
  'Clothing': Shirt,
  'Accessories': Watch,
  // ... more mappings
};
```

**Usage:**
```typescript
import { getCategoryIcon, getCategoryColor } from '@/lib/get-category-icon';

const IconComponent = getCategoryIcon('Hair');
const colorClass = getCategoryColor('Hair');

// In a component
<IconComponent className={`w-4 h-4 ${colorClass}`} />
```

### Store Pack Utilities

Utilities for managing store packs and categories.

**Location:** `src/lib/store-packs.ts`

```typescript
// Get store pack categories
export function getStorePackCategories(): string[] {
  return ['Fantasy', 'Modern', 'Sci-Fi', 'Historical', 'Anime'];
}

// Filter packs by category
export function filterPacksByCategory(
  packs: DataPack[],
  category: string
): DataPack[] {
  return packs.filter(pack => 
    pack.tags?.includes(category.toLowerCase())
  );
}

// Sort packs by popularity
export function sortPacksByPopularity(packs: DataPack[]): DataPack[] {
  return packs.sort((a, b) => (b.downloadCount || 0) - (a.downloadCount || 0));
}

// Get featured packs
export function getFeaturedPacks(packs: DataPack[], limit: number = 6): DataPack[] {
  return packs
    .filter(pack => pack.rating && pack.rating >= 4.0)
    .sort((a, b) => (b.rating || 0) - (a.rating || 0))
    .slice(0, limit);
}
```

## Performance Utilities

### Debouncing and Throttling

Utilities for optimizing performance with user interactions.

```typescript
// Debounce function
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: NodeJS.Timeout;
  
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), delay);
  };
}

// Throttle function
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean;
  
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}

// Memoization utility
export function memoize<T extends (...args: any[]) => any>(fn: T): T {
  const cache = new Map();
  
  return ((...args: any[]) => {
    const key = JSON.stringify(args);
    if (cache.has(key)) {
      return cache.get(key);
    }
    
    const result = fn(...args);
    cache.set(key, result);
    return result;
  }) as T;
}
```

**Usage:**
```typescript
import { debounce, throttle, memoize } from '@/lib/performance-utils';

// Debounced search
const debouncedSearch = debounce((query: string) => {
  performSearch(query);
}, 300);

// Throttled scroll handler
const throttledScroll = throttle(() => {
  handleScroll();
}, 100);

// Memoized expensive calculation
const memoizedCalculation = memoize((config: CharacterConfiguration) => {
  return expensivePromptGeneration(config);
});
```

## Error Handling Utilities

### Error Processing and Logging

Utilities for handling and processing errors consistently.

```typescript
// Custom error classes
export class ValidationError extends Error {
  constructor(message: string, public field?: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

export class ApiError extends Error {
  constructor(
    message: string,
    public statusCode: number,
    public code?: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

// Error processing
export function processError(error: unknown): {
  message: string;
  code?: string;
  statusCode?: number;
} {
  if (error instanceof ApiError) {
    return {
      message: error.message,
      code: error.code,
      statusCode: error.statusCode
    };
  }
  
  if (error instanceof ValidationError) {
    return {
      message: error.message,
      code: 'VALIDATION_ERROR'
    };
  }
  
  if (error instanceof Error) {
    return { message: error.message };
  }
  
  return { message: 'An unexpected error occurred' };
}

// Safe async wrapper
export async function safeAsync<T>(
  promise: Promise<T>
): Promise<[T | null, Error | null]> {
  try {
    const result = await promise;
    return [result, null];
  } catch (error) {
    return [null, error instanceof Error ? error : new Error(String(error))];
  }
}
```

This comprehensive utility documentation covers all the helper functions and utilities used throughout the Character Engine application. These utilities provide reusable functionality for common operations, data processing, validation, and system integration.