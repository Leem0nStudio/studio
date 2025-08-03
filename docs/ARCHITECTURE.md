# Architecture Overview

This document provides a comprehensive overview of the Character Engine application architecture, system design, and technical decisions.

## Table of Contents

- [System Overview](#system-overview)
- [Technology Stack](#technology-stack)
- [Application Architecture](#application-architecture)
- [Data Flow](#data-flow)
- [Database Design](#database-design)
- [AI Integration](#ai-integration)
- [Security Architecture](#security-architecture)
- [Performance Considerations](#performance-considerations)
- [Scalability](#scalability)

## System Overview

Character Engine is a modern web application built for creating, customizing, and sharing AI-generated character images. The system combines a Next.js frontend with Firebase backend services and Google AI capabilities to provide a seamless user experience.

### Key Features

- **Character Creation**: Interactive character builder with customizable options
- **AI Image Generation**: Integration with external AI services for image creation
- **User Management**: Authentication and user profile management
- **Content Sharing**: Public feed for sharing character creations
- **Data Packs**: Extensible character option system
- **Internationalization**: Multi-language support

### Architecture Principles

1. **Modularity**: Component-based architecture with clear separation of concerns
2. **Scalability**: Designed to handle growing user base and feature set
3. **Performance**: Optimized for fast loading and responsive interactions
4. **Security**: Comprehensive security measures for user data and authentication
5. **Maintainability**: Clean code structure with comprehensive documentation

## Technology Stack

### Frontend

- **Framework**: Next.js 15.3.3 (React 18.3.1)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: Radix UI primitives
- **State Management**: React hooks and context
- **Forms**: React Hook Form
- **Icons**: Lucide React

### Backend

- **Runtime**: Node.js
- **Framework**: Next.js API routes
- **Database**: Firebase Firestore
- **Authentication**: Firebase Auth
- **File Storage**: Firebase Storage (planned)
- **Server Actions**: Next.js server actions

### AI & External Services

- **AI Framework**: Google Genkit
- **LLM Provider**: Google AI (Gemini)
- **Image Generation**: External APIs (Civitai integration)
- **Translation**: Google Translate API

### Development & Deployment

- **Package Manager**: npm/yarn
- **Build Tool**: Next.js built-in
- **Linting**: ESLint
- **Type Checking**: TypeScript
- **Deployment**: Vercel (recommended), Firebase Hosting

## Application Architecture

### High-Level Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Client App    │    │   Next.js API   │    │  External APIs  │
│   (Next.js)     │◄──►│     Routes      │◄──►│   (Civitai,     │
│                 │    │                 │    │   Google AI)    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       
         │                       │                       
         ▼                       ▼                       
┌─────────────────┐    ┌─────────────────┐              
│  Firebase Auth  │    │ Firebase Store  │              
│                 │    │   (Firestore)   │              
└─────────────────┘    └─────────────────┘              
```

### Directory Structure

```
src/
├── app/                    # Next.js App Router
│   ├── api/               # API routes
│   ├── (auth)/           # Authentication pages
│   ├── creator/          # Character creator
│   ├── gallery/          # Image gallery
│   └── feed/            # Public feed
├── components/           # Reusable components
│   ├── ui/              # Base UI components
│   ├── character/       # Character-specific components
│   └── layout/          # Layout components
├── hooks/               # Custom React hooks
├── lib/                 # Utility libraries
│   ├── server/         # Server-side utilities
│   └── types.ts        # Type definitions
└── ai/                  # AI flows and configuration
    └── flows/          # Genkit flows
```

### Component Hierarchy

```
App Layout
├── Navigation
├── Auth Provider
└── Main Content
    ├── Character Creator
    │   ├── Option Selector
    │   ├── Preview Panel
    │   └── Generation Controls
    ├── Gallery
    │   ├── Image Grid
    │   └── Filter Controls
    └── Public Feed
        ├── Post List
        └── Post Creation
```

## Data Flow

### User Authentication Flow

```mermaid
sequenceDiagram
    participant U as User
    participant C as Client
    participant F as Firebase Auth
    participant D as Firestore

    U->>C: Login Request
    C->>F: Authenticate User
    F->>C: Auth Token
    C->>D: Create/Update User Profile
    D->>C: User Data
    C->>U: Login Success
```

### Character Generation Flow

```mermaid
sequenceDiagram
    participant U as User
    participant C as Client
    participant A as API Route
    participant AI as AI Service
    participant D as Database

    U->>C: Configure Character
    C->>C: Generate Prompt
    C->>A: Generation Request
    A->>AI: Generate Image
    AI->>A: Image Result
    A->>D: Save Generation Data
    A->>C: Generation Response
    C->>U: Display Result
```

### Data Synchronization

The application uses Firebase Firestore's real-time capabilities for data synchronization:

1. **Real-time Updates**: Changes to user data, presets, and public posts are synchronized in real-time
2. **Offline Support**: Firebase provides offline caching and synchronization
3. **Optimistic Updates**: UI updates immediately while database operations complete in the background

## Database Design

### Firestore Collections

#### Users Collection (`/users/{userId}`)

```typescript
{
  uid: string;                    // Firebase Auth UID
  email: string;                  // User email
  displayName?: string;           // Display name
  photoURL?: string;              // Profile photo URL
  contentMode: 'sfw' | 'nsfw';    // Content preference
  apiKey?: string;                // Encrypted external API key
  credits?: number;               // Available credits
  isPro?: boolean;                // Pro subscription status
  createdAt: Timestamp;           // Account creation
  lastLogin: Timestamp;           // Last login time
}
```

#### Presets Collection (`/presets/{presetId}`)

```typescript
{
  id: string;                     // Preset ID
  userId: string;                 // Owner user ID
  name: string;                   // Preset name
  baseConfig: CharacterConfiguration; // Character configuration
  images: CharacterImage[];       // Generated images
  story?: string;                 // Character backstory
  collection?: string;            // Collection name
  tags?: string[];               // Search tags
  isPublic?: boolean;            // Public visibility
  createdAt: Timestamp;          // Creation time
  updatedAt: Timestamp;          // Last update
}
```

#### Data Packs Collection (`/data-packs/{packId}`)

```typescript
{
  id: string;                     // Pack ID
  userId: string;                 // Creator user ID
  name: string;                   // Pack name
  yamlContent: string;            // YAML configuration
  type: 'free' | 'premium';       // Pack type
  coverImage?: string;            // Cover image URL
  description?: string;           // Pack description
  version: string;                // Version number
  tags: string[];                // Category tags
  downloadCount: number;          // Download statistics
  rating: number;                 // User rating
  createdAt: Timestamp;          // Creation time
  updatedAt: Timestamp;          // Last update
}
```

#### Public Feed Collection (`/public-feed/{postId}`)

```typescript
{
  id: string;                     // Post ID
  title: string;                  // Post title
  description?: string;           // Post description
  imageUrl: string;               // Featured image URL
  originalPresetId: string;       // Source preset ID
  authorId: string;               // Author user ID
  authorName: string;             // Author display name
  characterData: Preset;          // Embedded character data
  tags: string[];                // Search tags
  isNsfw: boolean;               // NSFW content flag
  likes: number;                 // Like count
  views: number;                 // View count
  featured: boolean;             // Featured status
  createdAt: Timestamp;          // Post creation time
}
```

### Data Relationships

```
Users (1) ──────────── (N) Presets
Users (1) ──────────── (N) Data Packs
Users (1) ──────────── (N) Public Posts
Presets (1) ────────── (1) Public Posts
```

### Indexing Strategy

Key indexes for optimal query performance:

```javascript
// Composite indexes
presets: [
  ['userId', 'createdAt'],
  ['userId', 'updatedAt'],
  ['isPublic', 'createdAt']
]

publicFeed: [
  ['createdAt', 'featured'],
  ['tags', 'createdAt'],
  ['authorId', 'createdAt']
]

dataPacks: [
  ['type', 'downloadCount'],
  ['tags', 'rating'],
  ['userId', 'createdAt']
]
```

## AI Integration

### Genkit Architecture

The application uses Google Genkit for AI flow management:

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Client App    │    │  Genkit Flows   │    │   Google AI     │
│                 │◄──►│                 │◄──►│   (Gemini)      │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

### AI Flows

#### Story Generation Flow

```typescript
// Input: Character prompt and name
// Output: Generated character backstory
generateStoryFlow: {
  input: { prompt: string, characterName: string },
  output: { story: string }
}
```

#### Prompt Improvement Flow

```typescript
// Input: Original prompt
// Output: Enhanced prompt with suggestions
improvePromptFlow: {
  input: { originalPrompt: string, style?: string },
  output: { improvedPrompt: string, suggestions: string[] }
}
```

#### Translation Flow

```typescript
// Input: Text and target language
// Output: Translated text
translateTextFlow: {
  input: { text: string, targetLanguage: string },
  output: { translatedText: string, detectedLanguage?: string }
}
```

### AI Service Integration

```mermaid
graph TD
    A[User Request] --> B[Genkit Flow]
    B --> C{User API Key?}
    C -->|Yes| D[User-specific AI Instance]
    C -->|No| E[Global AI Instance]
    D --> F[Google AI API]
    E --> F
    F --> G[AI Response]
    G --> H[Process Response]
    H --> I[Return to User]
```

## Security Architecture

### Authentication & Authorization

1. **Firebase Authentication**: Handles user registration, login, and session management
2. **JWT Tokens**: Secure token-based authentication for API requests
3. **Role-based Access**: User roles and permissions for different features
4. **API Key Management**: Secure storage and handling of external API keys

### Data Security

1. **Firestore Security Rules**: Database-level access control
2. **Input Validation**: Comprehensive validation of all user inputs
3. **XSS Protection**: Content sanitization and CSP headers
4. **CSRF Protection**: Built-in Next.js CSRF protection

### Security Rules Example

```javascript
// Firestore security rules
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can only access their own data
    match /users/{userId} {
      allow read, write: if request.auth != null && 
        request.auth.uid == userId;
    }
    
    // Presets are owned by users
    match /presets/{presetId} {
      allow read, write: if request.auth != null && 
        resource.data.userId == request.auth.uid;
    }
    
    // Public feed is readable by authenticated users
    match /public-feed/{postId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null && 
        request.auth.uid == request.resource.data.authorId;
    }
  }
}
```

### API Security

1. **Rate Limiting**: Prevents abuse of API endpoints
2. **Input Sanitization**: All inputs are validated and sanitized
3. **Error Handling**: Secure error messages that don't leak sensitive information
4. **HTTPS Only**: All communications encrypted in transit

## Performance Considerations

### Frontend Optimization

1. **Code Splitting**: Automatic code splitting with Next.js
2. **Image Optimization**: Next.js Image component with automatic optimization
3. **Caching**: Aggressive caching strategies for static content
4. **Bundle Analysis**: Regular bundle size analysis and optimization

### Backend Optimization

1. **Database Indexing**: Optimized Firestore indexes for common queries
2. **Connection Pooling**: Efficient database connection management
3. **Caching Layers**: Redis caching for frequently accessed data
4. **CDN Integration**: Static asset delivery via CDN

### Real-time Performance

```mermaid
graph LR
    A[User Action] --> B[Optimistic Update]
    B --> C[UI Update]
    A --> D[Background Sync]
    D --> E[Database Update]
    E --> F[Real-time Sync]
    F --> G[Other Users]
```

### Performance Metrics

- **First Contentful Paint (FCP)**: < 1.5s
- **Largest Contentful Paint (LCP)**: < 2.5s
- **Cumulative Layout Shift (CLS)**: < 0.1
- **First Input Delay (FID)**: < 100ms

## Scalability

### Horizontal Scaling

1. **Stateless Design**: Application is stateless and can scale horizontally
2. **Database Sharding**: Firestore automatically handles sharding
3. **CDN Distribution**: Global content delivery network
4. **Auto-scaling**: Automatic scaling based on demand

### Vertical Scaling

1. **Resource Optimization**: Efficient memory and CPU usage
2. **Connection Limits**: Proper connection pool management
3. **Query Optimization**: Efficient database queries

### Scaling Strategies

#### Database Scaling

```mermaid
graph TD
    A[Application] --> B[Load Balancer]
    B --> C[App Instance 1]
    B --> D[App Instance 2]
    B --> E[App Instance N]
    C --> F[Firestore]
    D --> F
    E --> F
    F --> G[Auto-scaling]
```

#### Caching Strategy

1. **Browser Caching**: Static assets cached in browser
2. **CDN Caching**: Global edge caching
3. **Application Caching**: In-memory caching for frequent data
4. **Database Caching**: Query result caching

### Monitoring & Observability

1. **Performance Monitoring**: Real-time performance metrics
2. **Error Tracking**: Comprehensive error logging and alerting
3. **User Analytics**: Usage patterns and behavior analysis
4. **Resource Monitoring**: Server and database resource usage

### Future Scaling Considerations

1. **Microservices**: Potential migration to microservices architecture
2. **Multi-region Deployment**: Global deployment strategy
3. **Advanced Caching**: Redis or Memcached integration
4. **Message Queues**: Asynchronous processing for heavy operations

## Development Workflow

### Code Organization

1. **Feature-based Structure**: Code organized by features
2. **Shared Components**: Reusable components library
3. **Type Safety**: Comprehensive TypeScript coverage
4. **Documentation**: Inline documentation and external docs

### Quality Assurance

1. **Linting**: ESLint for code quality
2. **Type Checking**: TypeScript for type safety
3. **Testing**: Unit and integration tests (planned)
4. **Code Reviews**: Mandatory code review process

### Deployment Pipeline

```mermaid
graph LR
    A[Development] --> B[Linting]
    B --> C[Type Check]
    C --> D[Build]
    D --> E[Deploy to Staging]
    E --> F[Testing]
    F --> G[Deploy to Production]
```

This architecture supports the current feature set while providing a foundation for future growth and enhancement. The modular design allows for easy feature additions and modifications without affecting the core system stability.