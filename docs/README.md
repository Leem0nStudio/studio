# Character Engine Documentation

Welcome to the comprehensive documentation for the Character Engine application - a modern web application for creating, customizing, and sharing AI-generated character images.

## 📚 Documentation Index

### Getting Started
- **[Setup Guide](./SETUP.md)** - Complete setup and configuration instructions
- **[Architecture Overview](./ARCHITECTURE.md)** - System design and technical architecture

### Developer Reference
- **[API Reference](./API_REFERENCE.md)** - Complete API documentation for all endpoints
- **[Component Library](./COMPONENTS.md)** - UI components with props and examples
- **[Custom Hooks](./HOOKS.md)** - React hooks documentation and usage
- **[Type Definitions](./TYPES.md)** - TypeScript interfaces and types
- **[Utility Functions](./UTILITIES.md)** - Helper functions and utilities
- **[AI Flows](./AI_FLOWS.md)** - AI integration and Genkit flows

## 🚀 Quick Start

1. **Clone and Install**
   ```bash
   git clone <repository-url>
   cd character-engine
   npm install
   ```

2. **Configure Environment**
   ```bash
   cp .env.example .env
   # Edit .env with your Firebase and Google AI credentials
   ```

3. **Start Development**
   ```bash
   npm run dev
   ```

Visit [http://localhost:3000](http://localhost:3000) to see the application.

## 🏗️ Project Overview

### What is Character Engine?

Character Engine is a comprehensive platform that combines modern web technologies with AI capabilities to provide:

- **Interactive Character Builder**: Create detailed character configurations with customizable options
- **AI-Powered Image Generation**: Generate high-quality character images using external AI services
- **Story Generation**: Create compelling backstories using Google's Gemini AI
- **Community Features**: Share creations and discover characters from other users
- **Extensible Data Packs**: Custom character option collections in YAML format
- **Multi-language Support**: Built-in internationalization capabilities

### Key Features

#### 🎨 Character Creation
- Intuitive interface for building characters
- Extensive customization options (appearance, clothing, accessories)
- Real-time prompt generation
- Support for both SFW and NSFW content modes

#### 🤖 AI Integration
- **Google Genkit Framework**: Type-safe AI flow management
- **Story Generation**: Create character biographies and backstories
- **Prompt Enhancement**: Improve prompts for better image generation
- **Text Translation**: Multi-language content support

#### 🔐 User Management
- **Firebase Authentication**: Email/password and Google OAuth
- **User Profiles**: Customizable profiles with preferences
- **Content Filtering**: SFW/NSFW content modes
- **API Key Management**: Support for user-provided API keys

#### 📱 Modern UI/UX
- **Responsive Design**: Works seamlessly on desktop and mobile
- **Dark/Light Themes**: Automatic theme switching
- **Accessibility**: WCAG compliant components
- **Performance Optimized**: Fast loading and smooth interactions

#### 🌐 Community & Sharing
- **Public Feed**: Discover and share character creations
- **Preset System**: Save and load character configurations
- **Data Pack Store**: Download and share character option packs
- **Social Features**: Like, view, and interact with community content

## 🛠️ Technology Stack

### Frontend
- **Framework**: Next.js 15.3.3 with App Router
- **Language**: TypeScript for type safety
- **Styling**: Tailwind CSS with custom design system
- **UI Components**: Radix UI primitives with custom styling
- **State Management**: React Context and custom hooks
- **Forms**: React Hook Form with Zod validation

### Backend
- **Runtime**: Node.js with Next.js API routes
- **Database**: Firebase Firestore (NoSQL)
- **Authentication**: Firebase Auth
- **File Storage**: Firebase Storage (planned)
- **Server Actions**: Next.js server actions for database operations

### AI & External Services
- **AI Framework**: Google Genkit for flow management
- **LLM Provider**: Google AI (Gemini 1.5 Flash)
- **Image Generation**: External API integration (Civitai)
- **Translation**: Google Translate API

### Development & Deployment
- **Package Manager**: npm/yarn
- **Build System**: Next.js built-in optimization
- **Code Quality**: ESLint + TypeScript
- **Deployment**: Vercel (recommended) or Firebase Hosting

## 📖 Documentation Sections

### [Setup Guide](./SETUP.md)
Complete instructions for setting up the development environment, configuring Firebase, Google AI, and deploying to production.

**Topics Covered:**
- Prerequisites and requirements
- Environment configuration
- Firebase project setup
- Google AI integration
- Development workflow
- Production deployment
- Troubleshooting guide

### [Architecture Overview](./ARCHITECTURE.md)
Comprehensive system design documentation covering the application architecture, data flow, and technical decisions.

**Topics Covered:**
- System architecture and components
- Database design and relationships
- Security architecture
- Performance considerations
- Scalability strategies
- Development workflow

### [API Reference](./API_REFERENCE.md)
Complete API documentation for all endpoints, server actions, and AI flows.

**Topics Covered:**
- REST API endpoints
- Authentication and authorization
- Request/response schemas
- Error handling
- Rate limiting
- Webhook integration

### [Component Library](./COMPONENTS.md)
Comprehensive documentation for all UI components with props, examples, and usage patterns.

**Topics Covered:**
- Base UI components (buttons, inputs, etc.)
- Form components (selects, checkboxes, etc.)
- Layout components (cards, separators, etc.)
- Feedback components (alerts, toasts, etc.)
- Navigation components (dropdowns, tooltips, etc.)
- Usage guidelines and best practices

### [Custom Hooks](./HOOKS.md)
Documentation for all custom React hooks with parameters, return values, and usage examples.

**Topics Covered:**
- Authentication hooks
- Data management hooks
- UI state hooks
- Utility hooks
- Character creation hooks
- Performance considerations

### [Type Definitions](./TYPES.md)
Complete TypeScript type documentation covering all interfaces, types, and data structures.

**Topics Covered:**
- Core application types
- Character configuration types
- User and authentication types
- AI flow types
- API response types
- Utility types and type guards

### [Utility Functions](./UTILITIES.md)
Documentation for helper functions and utility libraries used throughout the application.

**Topics Covered:**
- Core utilities (class names, client detection)
- Character generation utilities
- Firebase utilities and server actions
- Validation and form utilities
- Text processing utilities
- Performance optimization utilities

### [AI Flows](./AI_FLOWS.md)
Comprehensive guide to AI integration using Google Genkit, including flow development and best practices.

**Topics Covered:**
- Genkit setup and configuration
- Available AI flows (story generation, prompt improvement, translation)
- Flow development patterns
- Testing and debugging
- Best practices and troubleshooting

## 🔧 Development Workflow

### Local Development

1. **Setup Environment**
   ```bash
   # Install dependencies
   npm install
   
   # Copy environment template
   cp .env.example .env
   ```

2. **Start Development Servers**
   ```bash
   # Main application
   npm run dev
   
   # AI development (optional)
   npm run genkit:dev
   ```

3. **Code Quality**
   ```bash
   # Linting
   npm run lint
   
   # Type checking
   npm run typecheck
   ```

### Project Structure

```
character-engine/
├── docs/                   # Documentation files
├── src/
│   ├── app/               # Next.js App Router
│   │   ├── api/          # API routes
│   │   ├── (auth)/       # Authentication pages
│   │   ├── creator/      # Character creator
│   │   ├── gallery/      # Image gallery
│   │   └── feed/         # Public feed
│   ├── components/       # React components
│   │   ├── ui/          # Base UI components
│   │   ├── character/   # Character-specific components
│   │   └── layout/      # Layout components
│   ├── hooks/           # Custom React hooks
│   ├── lib/             # Utility libraries
│   │   ├── server/      # Server-side utilities
│   │   └── types.ts     # Type definitions
│   └── ai/              # AI flows and configuration
│       └── flows/       # Genkit flows
├── public/              # Static assets
├── .env.example         # Environment template
├── package.json         # Dependencies and scripts
└── README.md           # Project overview
```

## 🚀 Deployment

### Vercel (Recommended)

1. **Connect Repository**
   - Import project in Vercel dashboard
   - Configure environment variables
   - Deploy automatically on push

2. **Environment Variables**
   ```env
   NEXT_PUBLIC_FIREBASE_API_KEY=your_key
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_domain
   # ... other Firebase config
   GOOGLE_AI_API_KEY=your_google_ai_key
   ```

### Firebase Hosting

1. **Setup Firebase CLI**
   ```bash
   npm install -g firebase-tools
   firebase login
   firebase init hosting
   ```

2. **Deploy**
   ```bash
   npm run build
   firebase deploy
   ```

## 🤝 Contributing

### Development Guidelines

1. **Code Style**
   - Use TypeScript for all new code
   - Follow existing naming conventions
   - Add JSDoc comments for public APIs
   - Use Prettier for code formatting

2. **Component Development**
   - Create reusable components in `src/components/ui/`
   - Include prop types and documentation
   - Add examples and usage patterns
   - Follow accessibility guidelines

3. **API Development**
   - Use proper HTTP status codes
   - Include comprehensive error handling
   - Add input validation with Zod
   - Document all endpoints

4. **AI Flow Development**
   - Use Genkit framework for all AI features
   - Define clear input/output schemas
   - Include error handling and fallbacks
   - Test flows in Genkit developer UI

### Pull Request Process

1. Fork the repository
2. Create a feature branch
3. Make your changes with tests
4. Update documentation as needed
5. Submit a pull request with clear description

## 📝 License

This project is licensed under the MIT License. See the LICENSE file for details.

## 🆘 Support

### Getting Help

- **Documentation**: Check the relevant documentation section
- **Issues**: Search existing GitHub issues
- **Discussions**: Join community discussions
- **Discord**: Join our Discord server (if available)

### Common Issues

- **Firebase Configuration**: Check environment variables and project setup
- **Build Errors**: Clear cache and reinstall dependencies
- **API Errors**: Verify API keys and quotas
- **Performance**: Check bundle size and optimization settings

### Useful Commands

```bash
# Development
npm run dev                 # Start development server
npm run genkit:dev         # Start AI development server

# Building
npm run build              # Build for production
npm run start              # Start production server

# Code Quality
npm run lint               # Run ESLint
npm run typecheck          # Run TypeScript checks

# Maintenance
rm -rf .next node_modules  # Clean build cache
npm install                # Reinstall dependencies
```

---

This documentation is maintained by the Character Engine development team. For updates and contributions, please refer to our GitHub repository.

**Last Updated**: January 2025  
**Documentation Version**: 1.0.0  
**Application Version**: 0.1.0