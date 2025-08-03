# AI Flows Documentation

This document provides comprehensive documentation for all AI flows and Google Genkit integration in the Character Engine application.

## Table of Contents

- [Overview](#overview)
- [Genkit Setup](#genkit-setup)
- [Available Flows](#available-flows)
- [Flow Development](#flow-development)
- [Testing and Debugging](#testing-and-debugging)
- [Best Practices](#best-practices)
- [Troubleshooting](#troubleshooting)

## Overview

The Character Engine uses Google Genkit as its AI framework to provide intelligent features like story generation, prompt improvement, and text translation. Genkit provides a structured way to build, test, and deploy AI-powered flows.

### Key Features

- **Type-safe AI Flows**: Fully typed input/output schemas
- **Flow Composition**: Combine multiple AI operations
- **Context Management**: User-specific AI instances with custom API keys
- **Development Tools**: Built-in testing and debugging interface
- **Production Ready**: Optimized for production deployment

### Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Client App    │    │  Genkit Flows   │    │   Google AI     │
│                 │◄──►│   (Server)      │◄──►│   (Gemini)      │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       
         │                       │                       
         ▼                       ▼                       
┌─────────────────┐    ┌─────────────────┐              
│  User Context   │    │  Flow Context   │              
│  (API Keys)     │    │  (Parameters)   │              
└─────────────────┘    └─────────────────┘              
```

## Genkit Setup

### Configuration

The Genkit instance is configured in `src/ai/genkit.ts`:

```typescript
import { genkit, GenkitOptions } from 'genkit';
import { googleAI, GoogleAIPluginOptions } from '@genkit-ai/googleai';

interface GenkitConfigOptions {
  apiKey?: string;
}

export function getGenkit(options?: GenkitConfigOptions) {
  const googleAiPluginOptions: GoogleAIPluginOptions = {};
  if (options?.apiKey) {
    googleAiPluginOptions.apiKey = options.apiKey;
  }
  
  const genkitConfig: GenkitOptions = {
    plugins: [
      googleAI(googleAiPluginOptions),
    ],
    logSinks: [],
    traceSinks: [],
    defaultModel: 'googleai/gemini-1.5-flash-latest',
  };

  return genkit(genkitConfig);
}

// Export a default, globally configured instance
export const ai = getGenkit();
```

### Environment Variables

Required environment variables for AI functionality:

```env
# Google AI API Key (required)
GOOGLE_AI_API_KEY=your_google_ai_api_key

# Optional: Genkit development settings
GENKIT_ENV=dev
DEBUG=genkit:*
```

### Development Server

Start the Genkit development server for testing and debugging:

```bash
# Start Genkit in development mode
npm run genkit:dev

# Start with file watching
npm run genkit:watch
```

The Genkit developer UI will be available at `http://localhost:4000`.

## Available Flows

### 1. Generate Story Flow

Generates character biographies and backstories based on character descriptions.

**Location:** `src/ai/flows/generate-story-flow.ts`

#### Input Schema

```typescript
interface GenerateStoryInput {
  prompt: string;        // Character description
  characterName: string; // Character's name to use in the story
}
```

#### Output Schema

```typescript
interface GenerateStoryOutput {
  story: string; // Generated biography/backstory
}
```

#### Implementation

```typescript
import { z } from 'zod';
import { ai } from '@/ai/genkit';
import { FlowContext, Flow } from 'genkit/flow';

const GenerateStoryInputSchema = z.object({
  prompt: z.string().describe('The character prompt to generate a story from.'),
  characterName: z
    .string()
    .describe("The character's name to use in the story."),
});

const GenerateStoryOutputSchema = z.object({
  story: z
    .string()
    .describe('A creative and detailed biography for the character.'),
});

const generateStoryFlow: Flow<typeof GenerateStoryInputSchema, typeof GenerateStoryOutputSchema> = ai.defineFlow(
  {
    name: 'generateStoryFlow',
    inputSchema: GenerateStoryInputSchema,
    outputSchema: GenerateStoryOutputSchema,
  },
  async (input, context) => {
    const activeAI = context?.ai || ai;
    
    const result = await activeAI.generate({
      prompt: `You are a creative writer and storyteller. Based on the following character description, write a compelling and imaginative biography for them.

      The character's name is ${input.characterName}. Use this name in the story. Give them a rich backstory and a distinct personality. The story should be a few paragraphs long.

      Character Description: ${input.prompt}
      `,
      output: {
          schema: GenerateStoryOutputSchema,
      }
    });

    const output = result.output;
    if (!output) {
      throw new Error('Failed to generate story.');
    }
    return output;
  }
);

export async function generateStory(
  input: GenerateStoryInput,
  context?: FlowContext
): Promise<GenerateStoryOutput> {
  return generateStoryFlow(input, context);
}
```

#### Usage Example

```typescript
import { generateStory } from '@/ai/flows/generate-story-flow';

// Basic usage
const result = await generateStory({
  prompt: "A brave elven warrior from the northern forests",
  characterName: "Aelindra"
});

console.log(result.story);
// Output: "Aelindra is a skilled warrior who grew up in the ancient forests..."

// With user context (custom API key)
const userContext = {
  ai: getGenkit({ apiKey: userApiKey })
};

const customResult = await generateStory({
  prompt: "A mysterious mage with control over shadows",
  characterName: "Shadowmere"
}, userContext);
```

### 2. Improve Prompt Flow

Enhances and optimizes character prompts for better AI image generation.

**Location:** `src/ai/flows/improve-prompt.ts`

#### Input Schema

```typescript
interface ImprovePromptInput {
  originalPrompt: string;    // Original character prompt
  style?: string;            // Optional style preference
}
```

#### Output Schema

```typescript
interface ImprovePromptOutput {
  improvedPrompt: string;    // Enhanced prompt
  suggestions: string[];     // Additional suggestions
}
```

#### Implementation

```typescript
const ImprovePromptInputSchema = z.object({
  originalPrompt: z.string().describe('The original prompt to improve.'),
  style: z.string().optional().describe('Optional style preference.'),
});

const ImprovePromptOutputSchema = z.object({
  improvedPrompt: z.string().describe('The enhanced and optimized prompt.'),
  suggestions: z.array(z.string()).describe('Additional suggestions for improvement.'),
});

const improvePromptFlow = ai.defineFlow(
  {
    name: 'improvePromptFlow',
    inputSchema: ImprovePromptInputSchema,
    outputSchema: ImprovePromptOutputSchema,
  },
  async (input, context) => {
    const activeAI = context?.ai || ai;
    
    const styleInstruction = input.style 
      ? `Focus on ${input.style} style elements.` 
      : '';
    
    const result = await activeAI.generate({
      prompt: `You are an expert at writing prompts for AI image generation. Your task is to improve the given prompt to make it more detailed, specific, and likely to produce high-quality results.

      Guidelines:
      - Add descriptive adjectives and specific details
      - Include lighting, composition, and quality modifiers
      - Maintain the original intent and character
      - Make it suitable for AI art generation
      ${styleInstruction}

      Original prompt: ${input.originalPrompt}

      Provide an improved version and 3-5 additional suggestions for enhancement.`,
      output: {
        schema: ImprovePromptOutputSchema,
      }
    });

    return result.output!;
  }
);

export async function improvePrompt(
  input: ImprovePromptInput,
  context?: FlowContext
): Promise<ImprovePromptOutput> {
  return improvePromptFlow(input, context);
}
```

#### Usage Example

```typescript
import { improvePrompt } from '@/ai/flows/improve-prompt';

const result = await improvePrompt({
  originalPrompt: "A female warrior",
  style: "fantasy"
});

console.log(result.improvedPrompt);
// Output: "A fierce female warrior with flowing auburn hair, wearing ornate silver armor..."

console.log(result.suggestions);
// Output: ["Add weapon details", "Specify background setting", ...]
```

### 3. Translate Text Flow

Translates text content to different languages while preserving meaning and context.

**Location:** `src/ai/flows/translate-text-flow.ts`

#### Input Schema

```typescript
interface TranslateTextInput {
  text: string;              // Text to translate
  targetLanguage: string;    // Target language code (e.g., 'es', 'fr', 'de')
  sourceLanguage?: string;   // Optional source language (auto-detect if not provided)
}
```

#### Output Schema

```typescript
interface TranslateTextOutput {
  translatedText: string;        // Translated content
  detectedLanguage?: string;     // Detected source language
}
```

#### Implementation

```typescript
const TranslateTextInputSchema = z.object({
  text: z.string().describe('The text to translate.'),
  targetLanguage: z.string().describe('Target language code (e.g., es, fr, de).'),
  sourceLanguage: z.string().optional().describe('Source language code (auto-detect if not provided).'),
});

const TranslateTextOutputSchema = z.object({
  translatedText: z.string().describe('The translated text.'),
  detectedLanguage: z.string().optional().describe('Detected source language.'),
});

const translateTextFlow = ai.defineFlow(
  {
    name: 'translateTextFlow',
    inputSchema: TranslateTextInputSchema,
    outputSchema: TranslateTextOutputSchema,
  },
  async (input, context) => {
    const activeAI = context?.ai || ai;
    
    const sourceInstruction = input.sourceLanguage 
      ? `from ${input.sourceLanguage}` 
      : '(auto-detect source language)';
    
    const result = await activeAI.generate({
      prompt: `Translate the following text ${sourceInstruction} to ${input.targetLanguage}. 
      
      Maintain the original meaning, tone, and context. If the text contains character descriptions or creative content, preserve the creative elements while making them natural in the target language.
      
      Text to translate: ${input.text}
      
      Provide the translation and indicate the detected source language if not specified.`,
      output: {
        schema: TranslateTextOutputSchema,
      }
    });

    return result.output!;
  }
);

export async function translateText(
  input: TranslateTextInput,
  context?: FlowContext
): Promise<TranslateTextOutput> {
  return translateTextFlow(input, context);
}
```

#### Usage Example

```typescript
import { translateText } from '@/ai/flows/translate-text-flow';

const result = await translateText({
  text: "A brave knight from the northern kingdoms",
  targetLanguage: "es"
});

console.log(result.translatedText);
// Output: "Un valiente caballero de los reinos del norte"

console.log(result.detectedLanguage);
// Output: "en"
```

## Flow Development

### Creating New Flows

1. **Create Flow File**: Create a new file in `src/ai/flows/`
2. **Define Schemas**: Use Zod to define input/output schemas
3. **Implement Flow**: Use `ai.defineFlow()` to create the flow
4. **Export Function**: Export a wrapper function for easy usage

#### Flow Template

```typescript
import { z } from 'zod';
import { ai } from '@/ai/genkit';
import { FlowContext, Flow } from 'genkit/flow';

// Define input schema
const MyFlowInputSchema = z.object({
  input: z.string().describe('Input description'),
  options: z.object({
    setting: z.string().optional()
  }).optional()
});

// Define output schema
const MyFlowOutputSchema = z.object({
  result: z.string().describe('Output description'),
  metadata: z.object({
    confidence: z.number(),
    processingTime: z.number()
  }).optional()
});

// Type definitions
export type MyFlowInput = z.infer<typeof MyFlowInputSchema>;
export type MyFlowOutput = z.infer<typeof MyFlowOutputSchema>;

// Define the flow
const myFlow: Flow<typeof MyFlowInputSchema, typeof MyFlowOutputSchema> = ai.defineFlow(
  {
    name: 'myFlow',
    inputSchema: MyFlowInputSchema,
    outputSchema: MyFlowOutputSchema,
  },
  async (input, context) => {
    const activeAI = context?.ai || ai;
    
    try {
      const result = await activeAI.generate({
        prompt: `Your prompt here: ${input.input}`,
        output: {
          schema: MyFlowOutputSchema,
        }
      });

      return result.output!;
    } catch (error) {
      throw new Error(`Flow failed: ${error.message}`);
    }
  }
);

// Export wrapper function
export async function runMyFlow(
  input: MyFlowInput,
  context?: FlowContext
): Promise<MyFlowOutput> {
  return myFlow(input, context);
}
```

### Flow Context and User API Keys

Flows can use user-specific API keys through context:

```typescript
// In your API route or server action
import { getGenkit } from '@/ai/genkit';
import { generateStory } from '@/ai/flows/generate-story-flow';

export async function POST(request: Request) {
  const { prompt, characterName, userApiKey } = await request.json();
  
  // Create user-specific context if API key provided
  const context = userApiKey ? {
    ai: getGenkit({ apiKey: userApiKey })
  } : undefined;
  
  const result = await generateStory({
    prompt,
    characterName
  }, context);
  
  return Response.json(result);
}
```

### Error Handling

Implement robust error handling in your flows:

```typescript
const myFlow = ai.defineFlow(
  {
    name: 'myFlow',
    inputSchema: MyFlowInputSchema,
    outputSchema: MyFlowOutputSchema,
  },
  async (input, context) => {
    const activeAI = context?.ai || ai;
    
    try {
      // Validate input
      if (!input.text || input.text.trim().length === 0) {
        throw new Error('Input text is required');
      }
      
      const result = await activeAI.generate({
        prompt: `Process this text: ${input.text}`,
        output: { schema: MyFlowOutputSchema }
      });

      if (!result.output) {
        throw new Error('AI generation failed to produce output');
      }

      return result.output;
    } catch (error) {
      console.error('Flow error:', error);
      
      // Return structured error or rethrow
      throw new Error(`Flow processing failed: ${error.message}`);
    }
  }
);
```

## Testing and Debugging

### Using Genkit Developer UI

1. Start the development server:
   ```bash
   npm run genkit:dev
   ```

2. Open `http://localhost:4000` in your browser

3. Features available:
   - **Flow Testing**: Test flows with custom inputs
   - **Trace Inspection**: View detailed execution traces
   - **Model Testing**: Test AI models directly
   - **Performance Monitoring**: View execution times and costs

### Unit Testing Flows

```typescript
// tests/ai/flows/generate-story.test.ts
import { generateStory } from '@/ai/flows/generate-story-flow';

describe('Generate Story Flow', () => {
  it('should generate a story for a character', async () => {
    const result = await generateStory({
      prompt: 'A brave warrior',
      characterName: 'Testius'
    });
    
    expect(result.story).toBeDefined();
    expect(result.story).toContain('Testius');
    expect(result.story.length).toBeGreaterThan(50);
  });

  it('should handle empty prompts gracefully', async () => {
    await expect(generateStory({
      prompt: '',
      characterName: 'Test'
    })).rejects.toThrow();
  });
});
```

### Integration Testing

```typescript
// tests/api/ai.test.ts
import { POST } from '@/app/api/ai/generate-story/route';

describe('AI API Integration', () => {
  it('should generate story via API', async () => {
    const request = new Request('http://localhost:3000/api/ai/generate-story', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt: 'A mysterious mage',
        characterName: 'Mysticus'
      })
    });

    const response = await POST(request);
    const result = await response.json();

    expect(response.status).toBe(200);
    expect(result.story).toBeDefined();
  });
});
```

## Best Practices

### 1. Schema Design

- Use descriptive field names and descriptions
- Make optional fields truly optional
- Include validation constraints where appropriate

```typescript
const GoodSchema = z.object({
  characterDescription: z.string()
    .min(10, 'Description must be at least 10 characters')
    .max(1000, 'Description must be less than 1000 characters')
    .describe('Detailed description of the character'),
  
  generationOptions: z.object({
    style: z.enum(['realistic', 'anime', 'fantasy']).optional(),
    quality: z.enum(['draft', 'standard', 'high']).default('standard'),
    nsfw: z.boolean().default(false)
  }).optional().describe('Optional generation parameters')
});
```

### 2. Prompt Engineering

- Be specific and detailed in your prompts
- Include examples when helpful
- Use consistent formatting
- Handle edge cases

```typescript
const goodPrompt = `You are an expert character story writer. Create a compelling backstory for the character described below.

Requirements:
- 2-3 paragraphs in length
- Include personality traits and motivations
- Mention their background and skills
- Use the character's name: ${input.characterName}
- Maintain consistency with the description

Character Description: ${input.prompt}

Write an engaging backstory that brings this character to life:`;
```

### 3. Error Handling

- Provide meaningful error messages
- Log errors for debugging
- Implement fallback strategies
- Validate inputs thoroughly

```typescript
async (input, context) => {
  try {
    // Input validation
    if (!input.prompt?.trim()) {
      throw new Error('Character prompt is required');
    }
    
    if (!input.characterName?.trim()) {
      throw new Error('Character name is required');
    }
    
    // Flow logic with error handling
    const result = await activeAI.generate({
      prompt: buildPrompt(input),
      output: { schema: OutputSchema }
    });
    
    if (!result.output) {
      throw new Error('AI failed to generate valid output');
    }
    
    return result.output;
  } catch (error) {
    console.error(`Flow ${flowName} failed:`, error);
    throw new Error(`Failed to process request: ${error.message}`);
  }
}
```

### 4. Performance Optimization

- Cache expensive operations
- Use appropriate model sizes
- Implement request timeouts
- Monitor token usage

```typescript
// Implement caching for expensive operations
const cache = new Map();

const cachedFlow = ai.defineFlow(
  flowConfig,
  async (input, context) => {
    const cacheKey = JSON.stringify(input);
    
    if (cache.has(cacheKey)) {
      return cache.get(cacheKey);
    }
    
    const result = await processInput(input, context);
    cache.set(cacheKey, result);
    
    return result;
  }
);
```

### 5. Security Considerations

- Validate all inputs
- Sanitize outputs when necessary
- Implement rate limiting
- Protect API keys

```typescript
// Input sanitization
const sanitizeInput = (input: string): string => {
  return input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/[<>]/g, '')
    .trim();
};

const secureFlow = ai.defineFlow(
  flowConfig,
  async (input, context) => {
    // Sanitize inputs
    const cleanPrompt = sanitizeInput(input.prompt);
    const cleanName = sanitizeInput(input.characterName);
    
    // Process with clean inputs
    const result = await processSecurely({ 
      prompt: cleanPrompt, 
      characterName: cleanName 
    });
    
    return result;
  }
);
```

## Troubleshooting

### Common Issues

#### 1. API Key Issues

**Error:** "API key not valid" or "Authentication failed"

**Solutions:**
- Verify the Google AI API key is correct
- Check that the Generative Language API is enabled
- Ensure the API key has proper permissions
- Check for typos in environment variables

#### 2. Schema Validation Errors

**Error:** "Schema validation failed" or "Invalid output format"

**Solutions:**
- Verify Zod schema definitions match expected data
- Check that AI outputs conform to schema requirements
- Add proper error handling for malformed responses
- Use more specific schema constraints

#### 3. Flow Execution Timeouts

**Error:** "Flow execution timed out"

**Solutions:**
- Implement proper timeout handling
- Optimize prompts for faster generation
- Use smaller, faster models when appropriate
- Add retry logic for transient failures

#### 4. Context Issues

**Error:** "Context not found" or "User AI instance failed"

**Solutions:**
- Ensure proper context passing in API routes
- Validate user API keys before creating context
- Implement fallback to global AI instance
- Add proper error handling for context creation

### Debugging Tips

1. **Use Genkit Developer UI**: Test flows interactively
2. **Add Logging**: Include detailed logging in flows
3. **Validate Schemas**: Test schemas with various inputs
4. **Monitor Performance**: Track execution times and costs
5. **Test Edge Cases**: Handle empty inputs, long texts, etc.

### Performance Monitoring

```typescript
const monitoredFlow = ai.defineFlow(
  flowConfig,
  async (input, context) => {
    const startTime = Date.now();
    
    try {
      const result = await processInput(input, context);
      
      // Log success metrics
      console.log(`Flow completed in ${Date.now() - startTime}ms`);
      
      return result;
    } catch (error) {
      // Log error metrics
      console.error(`Flow failed after ${Date.now() - startTime}ms:`, error);
      throw error;
    }
  }
);
```

This comprehensive AI flows documentation provides everything needed to understand, develop, and maintain AI-powered features in the Character Engine application. The flows are designed to be robust, scalable, and easy to extend with new capabilities.