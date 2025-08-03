# Setup and Configuration Guide

This guide provides step-by-step instructions for setting up and configuring the Character Engine application for development and production environments.

## Table of Contents

- [Prerequisites](#prerequisites)
- [Environment Setup](#environment-setup)
- [Firebase Configuration](#firebase-configuration)
- [Google AI Integration](#google-ai-integration)
- [Development Setup](#development-setup)
- [Production Deployment](#production-deployment)
- [Environment Variables](#environment-variables)
- [Troubleshooting](#troubleshooting)

## Prerequisites

Before setting up the Character Engine application, ensure you have the following installed:

### Required Software

- **Node.js** (version 18.0 or higher)
  - Download from [nodejs.org](https://nodejs.org/)
  - Verify installation: `node --version`

- **npm** (comes with Node.js) or **yarn**
  - Verify npm: `npm --version`
  - Or install yarn: `npm install -g yarn`

- **Git** (for version control)
  - Download from [git-scm.com](https://git-scm.com/)
  - Verify installation: `git --version`

### Required Services

- **Firebase Project** (for authentication and database)
- **Google AI API** (for AI-powered features)
- **Civitai Account** (optional, for AI model integration)

## Environment Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd character-engine
```

### 2. Install Dependencies

```bash
# Using npm
npm install

# Or using yarn
yarn install
```

### 3. Create Environment File

Copy the example environment file and configure it:

```bash
cp .env.example .env
```

## Firebase Configuration

### 1. Create Firebase Project

1. Go to the [Firebase Console](https://console.firebase.google.com/)
2. Click "Create a project" or "Add project"
3. Enter your project name (e.g., "character-engine")
4. Choose whether to enable Google Analytics (optional)
5. Click "Create project"

### 2. Enable Authentication

1. In your Firebase project, go to **Authentication** > **Sign-in method**
2. Enable the following providers:
   - **Email/Password**: Click and toggle "Enable"
   - **Google**: Click, toggle "Enable", and configure OAuth consent

### 3. Create Firestore Database

1. Go to **Firestore Database** > **Create database**
2. Choose "Start in test mode" (you'll secure it later)
3. Select a location for your database
4. Click "Done"

### 4. Configure Security Rules

Replace the default Firestore rules with the provided rules:

```javascript
// firestore.rules
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can read/write their own data
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Users can read/write their own presets
    match /presets/{presetId} {
      allow read, write: if request.auth != null && 
        resource.data.userId == request.auth.uid;
    }
    
    // Users can read/write their own data packs
    match /data-packs/{packId} {
      allow read, write: if request.auth != null && 
        resource.data.userId == request.auth.uid;
    }
    
    // Public feed is readable by all authenticated users
    match /public-feed/{postId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && 
        request.auth.uid == resource.data.authorId;
    }
    
    // Public data packs are readable by all
    match /public-data-packs/{packId} {
      allow read: if request.auth != null;
    }
  }
}
```

### 5. Get Firebase Configuration

#### Client-Side Configuration

1. Go to **Project Settings** (gear icon)
2. Scroll to "Your apps" section
3. Click the web app icon (`</>`) to create a web app
4. Register your app with a nickname
5. Copy the configuration object

Add these values to your `.env` file:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=your_measurement_id
```

#### Server-Side Configuration

1. Go to **Project Settings** > **Service accounts**
2. Click "Generate new private key"
3. Download the JSON file
4. Add the following to your `.env` file:

```env
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your_project.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYour_Private_Key_Here\n-----END PRIVATE KEY-----\n"
```

**Important:** Wrap the private key in double quotes and include the newline characters (`\n`).

## Google AI Integration

### 1. Get Google AI API Key

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Click "Create API Key"
3. Choose your Google Cloud project or create a new one
4. Copy the generated API key

### 2. Configure API Key

Add to your `.env` file:

```env
GOOGLE_AI_API_KEY=your_google_ai_api_key
```

### 3. Enable Required APIs

In Google Cloud Console, enable:
- Generative Language API
- Cloud Translation API (if using translation features)

## Development Setup

### 1. Install Development Dependencies

```bash
npm install --dev
# or
yarn install --dev
```

### 2. Start Development Server

```bash
npm run dev
# or
yarn dev
```

The application will be available at `http://localhost:3000`.

### 3. Start Genkit Development Server (Optional)

For AI flow development and testing:

```bash
npm run genkit:dev
# or
yarn genkit:dev
```

This starts the Genkit developer UI at `http://localhost:4000`.

### 4. Development Scripts

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linting
npm run lint

# Type checking
npm run typecheck

# Start Genkit in development mode
npm run genkit:dev

# Start Genkit with file watching
npm run genkit:watch
```

## Production Deployment

### 1. Build the Application

```bash
npm run build
```

### 2. Environment Variables for Production

Ensure all environment variables are set in your production environment:

```env
# Firebase Configuration
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=

# Firebase Admin
FIREBASE_PROJECT_ID=
FIREBASE_CLIENT_EMAIL=
FIREBASE_PRIVATE_KEY=

# Google AI
GOOGLE_AI_API_KEY=

# Optional: Civitai Integration
CIVITAI_API_KEY=

# Production Settings
NODE_ENV=production
NEXTAUTH_URL=https://your-domain.com
NEXTAUTH_SECRET=your_nextauth_secret
```

### 3. Deploy to Vercel (Recommended)

1. Install Vercel CLI:
   ```bash
   npm install -g vercel
   ```

2. Login to Vercel:
   ```bash
   vercel login
   ```

3. Deploy:
   ```bash
   vercel --prod
   ```

4. Set environment variables in Vercel dashboard

### 4. Deploy to Firebase Hosting

1. Install Firebase CLI:
   ```bash
   npm install -g firebase-tools
   ```

2. Login to Firebase:
   ```bash
   firebase login
   ```

3. Initialize Firebase Hosting:
   ```bash
   firebase init hosting
   ```

4. Deploy:
   ```bash
   npm run build
   firebase deploy
   ```

### 5. Deploy to Other Platforms

The application can be deployed to any platform that supports Next.js:

- **Netlify**: Connect your Git repository
- **Railway**: Use the provided railway.json configuration
- **Docker**: Use the provided Dockerfile
- **AWS/Google Cloud**: Deploy as a containerized application

## Environment Variables

### Complete Environment Variables Reference

```env
# ============================================
# FIREBASE CONFIGURATION (Required)
# ============================================

# Client-side Firebase config (all required)
NEXT_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abcdef123456
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=G-XXXXXXXXXX

# Server-side Firebase Admin config (all required)
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your_project.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYour_Private_Key_Here\n-----END PRIVATE KEY-----\n"

# ============================================
# GOOGLE AI CONFIGURATION (Required)
# ============================================

GOOGLE_AI_API_KEY=your_google_ai_api_key

# ============================================
# OPTIONAL INTEGRATIONS
# ============================================

# Civitai API (for AI models)
CIVITAI_API_KEY=your_civitai_api_key

# ============================================
# APPLICATION SETTINGS
# ============================================

# Environment
NODE_ENV=development # or production

# Application URL (for production)
NEXTAUTH_URL=https://your-domain.com

# NextAuth Secret (generate with: openssl rand -base64 32)
NEXTAUTH_SECRET=your_random_secret_string

# ============================================
# DEVELOPMENT SETTINGS (Optional)
# ============================================

# Enable debug logging
DEBUG=true

# Genkit configuration
GENKIT_ENV=dev
```

### Environment Variable Validation

The application validates required environment variables on startup. Missing variables will cause the application to fail with helpful error messages.

## Troubleshooting

### Common Issues

#### 1. Firebase Configuration Errors

**Error:** "Firebase configuration is missing"

**Solution:**
- Verify all `NEXT_PUBLIC_FIREBASE_*` variables are set
- Check for typos in variable names
- Ensure no trailing spaces in values

#### 2. Private Key Format Issues

**Error:** "Invalid private key format"

**Solution:**
- Ensure the private key is wrapped in double quotes
- Include `\n` characters for line breaks
- Copy the entire key including BEGIN/END markers

#### 3. Google AI API Errors

**Error:** "API key not valid"

**Solution:**
- Verify the API key is correct
- Ensure Generative Language API is enabled in Google Cloud
- Check API quotas and usage limits

#### 4. Build Errors

**Error:** "Module not found" or TypeScript errors

**Solution:**
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Clear Next.js cache
rm -rf .next

# Rebuild
npm run build
```

#### 5. Authentication Issues

**Error:** Users can't sign in

**Solution:**
- Check Firebase Authentication is enabled
- Verify OAuth configuration for Google sign-in
- Ensure domain is added to authorized domains

### Development Tips

#### 1. Hot Reloading Issues

If hot reloading isn't working:
```bash
# Restart development server
npm run dev

# Or clear Next.js cache
rm -rf .next
npm run dev
```

#### 2. Database Connection Issues

- Verify Firestore security rules allow your operations
- Check network connectivity
- Ensure service account has proper permissions

#### 3. Performance Optimization

For better development performance:
```bash
# Use yarn for faster installs
yarn install

# Enable SWC compiler (already configured)
# Disable source maps in development if needed
```

### Getting Help

If you encounter issues not covered here:

1. Check the [GitHub Issues](repository-issues-url)
2. Review Firebase documentation
3. Check Google AI Studio documentation
4. Join our Discord community (if available)

### Useful Commands

```bash
# Check Node.js and npm versions
node --version && npm --version

# Verify Firebase CLI installation
firebase --version

# Test Firebase connection
firebase projects:list

# Check environment variables
npm run env:check

# Run full type checking
npm run typecheck

# Clean and reinstall dependencies
rm -rf node_modules package-lock.json && npm install

# Reset development environment
rm -rf .next node_modules package-lock.json && npm install && npm run dev
```

This setup guide should get you up and running with the Character Engine application. Follow the steps carefully and refer to the troubleshooting section if you encounter any issues.