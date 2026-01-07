# replit.md

## Overview

This is an AI-powered study buddy application designed to help students learn technical subjects through interactive quizzes. Users can log in, select a subject (DBMS, OS, Computer Networks, or Machine Learning), take quizzes, and receive feedback on their performance including weak areas identification.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack React Query for server state
- **Styling**: Tailwind CSS with shadcn/ui component library
- **Animations**: Framer Motion for page transitions
- **Build Tool**: Vite

The frontend follows a page-based architecture with four main pages:
- Login: User authentication entry point
- Dashboard: Subject selection grid
- Quiz: Question display and answer submission
- Result: Score display and feedback

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Database ORM**: Drizzle ORM with PostgreSQL
- **Session Management**: express-session with MemoryStore
- **API Design**: REST endpoints with Zod validation schemas defined in `shared/routes.ts`

The backend uses a clean separation:
- `server/routes.ts`: API endpoint definitions
- `server/storage.ts`: Database access layer
- `server/questions.ts`: Static question bank for quizzes
- `shared/schema.ts`: Drizzle table definitions shared between client/server

### Data Flow
1. Shared route definitions (`shared/routes.ts`) define API contracts with Zod schemas
2. Frontend hooks (`client/src/hooks/use-study.ts`) consume these routes
3. Session storage maintains quiz state between requests
4. Results are persisted to PostgreSQL via Drizzle ORM

### AI Integrations
The project includes pre-built Replit AI integration modules in `server/replit_integrations/`:
- **Chat**: OpenAI-powered conversation system with persistent storage
- **Image**: Image generation using gpt-image-1 model
- **Batch**: Utilities for rate-limited batch LLM processing

## External Dependencies

### Database
- **PostgreSQL**: Primary database via `DATABASE_URL` environment variable
- **Drizzle Kit**: Schema migrations with `npm run db:push`

### AI Services
- **OpenAI API**: Used for chat completions and image generation
  - Configured via `AI_INTEGRATIONS_OPENAI_API_KEY` and `AI_INTEGRATIONS_OPENAI_BASE_URL` environment variables

### Key npm Packages
- `drizzle-orm` / `drizzle-zod`: Database ORM and schema validation
- `express-session` / `memorystore`: Session management
- `@tanstack/react-query`: Async state management
- `framer-motion`: Animation library
- `zod`: Runtime type validation for API contracts
- Full shadcn/ui component library (Radix UI primitives)

### Build & Development
- `tsx`: TypeScript execution for development
- `esbuild`: Server bundling for production
- `vite`: Frontend development and production builds