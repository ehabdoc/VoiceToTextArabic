# Arabic Speech Recognition Application

## Overview

This is a voice-to-Arabic speech recognition web application that converts spoken Arabic into text in real-time. The application uses the browser's built-in Web Speech API to capture and transcribe Arabic speech directly from the user's microphone, requiring no external API calls. It features a clean, Material Design-inspired interface optimized for clarity and immediate visual feedback during recording sessions.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- **React** with TypeScript for component-based UI development
- **Vite** as the build tool and development server with hot module replacement (HMR)
- **Wouter** for lightweight client-side routing
- Single Page Application (SPA) architecture with client-side rendering

**UI Component Strategy**
- **shadcn/ui** component library built on Radix UI primitives for accessible, composable components
- **Tailwind CSS** for utility-first styling with custom design tokens
- Material Design principles guide the visual language, prioritizing clarity and immediate feedback
- Custom CSS variables system for theme consistency (light/dark mode support built in)

**State Management**
- **TanStack Query** (React Query) for server state management and data fetching
- Local component state using React hooks for UI interactions
- Custom hooks pattern for reusable stateful logic (e.g., `use-speech-recognition`, `use-mobile`)

**Speech Recognition Architecture**
- Browser-native Web Speech API (no external dependencies)
- Custom `useSpeechRecognition` hook encapsulates all speech recognition logic
- Real-time transcription with interim results display
- Status-driven UI updates (idle, listening, processing, error states)
- Arabic language optimization with RTL text support

**Design System**
- Typography: Inter for UI/English, Noto Sans Arabic for Arabic text rendering
- Responsive breakpoint: 768px for mobile/desktop distinction
- Spacing system based on Tailwind's default scale
- Custom border radius and shadow tokens for visual consistency

### Backend Architecture

**Server Framework**
- **Express.js** as the HTTP server framework
- **Node.js** runtime with ES modules enabled
- HTTP server creation via native `http` module (prepared for WebSocket upgrades if needed)

**Development vs Production**
- Development: Vite middleware integration for HMR and instant updates
- Production: Static file serving from pre-built `dist/public` directory
- Custom logging middleware for request tracking and performance monitoring

**Build Process**
- **esbuild** bundles server code with selective dependency bundling (allowlist strategy)
- Client built separately via Vite for optimal browser delivery
- Server dependencies externalized except for critical performance packages

**API Structure**
- RESTful API pattern with `/api` prefix convention
- Route registration system via `registerRoutes` function
- Modular route organization designed for scalability

### Data Storage Solutions

**Current Implementation**
- **In-memory storage** via `MemStorage` class implementing `IStorage` interface
- User entity support with basic CRUD operations (getUser, getUserByUsername, createUser)
- UUID-based identifiers using Node's `crypto` module

**Database Preparation**
- **Drizzle ORM** configured for PostgreSQL (schema defined, migrations ready)
- **Neon Database** serverless driver integration prepared
- Schema defined in `shared/schema.ts` with Zod validation
- Migration system ready via `drizzle-kit` (run with `npm run db:push`)

**Design Decision**: Memory storage used for rapid prototyping and simple deployments. The architecture is prepared for PostgreSQL migration when persistence is required, with zero application code changes needed due to the `IStorage` interface abstraction.

### Authentication & Authorization

**Foundation Prepared**
- User schema with username/password fields defined
- Password storage structure in place (hashing implementation needed)
- Session management dependencies installed (`express-session`, `connect-pg-simple`)
- No authentication currently active, but infrastructure ready for:
  - Local authentication (Passport.js installed)
  - Session-based auth with PostgreSQL session store
  - JWT support (jsonwebtoken package available)

### External Dependencies

**UI Component Libraries**
- **Radix UI**: Comprehensive set of accessible, unstyled component primitives (@radix-ui/react-*)
- **shadcn/ui**: Pre-styled component configurations built on Radix
- **Lucide React**: Icon library for consistent iconography
- **cmdk**: Command menu component for potential keyboard navigation features

**Styling & Design**
- **Tailwind CSS**: Utility-first CSS framework
- **class-variance-authority**: Type-safe variant handling for components
- **tailwind-merge** & **clsx**: Utility for conditional class merging

**State & Data Management**
- **TanStack Query**: Server state management, caching, and synchronization
- **React Hook Form**: Form state management with validation (@hookform/resolvers)
- **Zod**: Schema validation library integrated with forms and database

**Database & ORM**
- **Drizzle ORM**: TypeScript ORM with zero-cost abstractions
- **Neon Database Serverless**: PostgreSQL driver optimized for serverless environments
- **drizzle-zod**: Automatic Zod schema generation from Drizzle schemas

**Development Tools**
- **Replit Plugins**: Development banner, error overlay, and cartographer for enhanced Replit development experience
- **TypeScript**: Full type safety across client and server
- **tsx**: TypeScript execution for development and build scripts

**Browser APIs**
- **Web Speech API**: Native browser speech recognition (no external API required)
- Requires modern browser support (Chrome, Edge, Safari)
- Microphone permission handling built into application flow

**Fonts**
- **Google Fonts**: Inter (UI/English) and Noto Sans Arabic (Arabic text)
- **Material Icons**: Icon font for consistent iconography