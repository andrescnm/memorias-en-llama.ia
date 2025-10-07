# Memorias en Llama

## Overview

Memorias en Llama is a memory-sharing and e-commerce platform where users can create, organize, and share personal memories while discovering aromatherapy candles inspired by emotions and experiences. The application combines social networking features with gamification elements and a curated candle marketplace.

The platform allows users to:
- Create and share memories with text, photos, audio, and video
- Tag memories with emotions and organize them by date/location
- Browse and interact with a community of memory sharers
- Earn points and badges through engagement
- Discover and purchase emotion-based aromatherapy candles

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Technology Stack:**
- React with TypeScript for type-safe component development
- Vite as the build tool and development server
- Wouter for lightweight client-side routing
- TailwindCSS for utility-first styling with custom design tokens
- Shadcn/ui components built on Radix UI primitives for accessible UI components

**Design System:**
- Warm, nostalgic color palette (beige, cream, soft greens, light blues, gold/copper accents)
- Custom CSS variables for theming (`--primary`, `--secondary`, `--accent`, etc.)
- Typography using Inter (sans-serif), Crimson Text (serif), and monospace fonts
- Consistent spacing and border radius system

**State Management:**
- TanStack Query (React Query) for server state management and caching
- React hooks for local component state
- Optimistic updates with query invalidation patterns

**Key Features:**
- Landing page for visitors to browse public content
- Authenticated user dashboard with memory feed and timeline
- Memory creation modal with media upload support
- Profile page with user statistics and badges
- Candle marketplace with emotion-based recommendations
- Gamification dashboard showing points, badges, and challenges

### Backend Architecture

**Technology Stack:**
- Express.js as the Node.js web framework
- TypeScript for type safety across the codebase
- Drizzle ORM for database operations with PostgreSQL
- Session-based authentication using OpenID Connect (Replit Auth)

**API Design:**
- RESTful endpoints organized by resource type
- Consistent error handling with appropriate HTTP status codes
- Request/response validation using Zod schemas
- Session management with PostgreSQL-backed session store

**Authentication:**
- OpenID Connect integration with Replit identity provider
- Passport.js strategy for authentication flow
- Session cookies with secure, HttpOnly flags
- User profile sync from OIDC claims to local database

**Core Modules:**
- `server/routes.ts`: API endpoint definitions and request handlers
- `server/storage.ts`: Data access layer abstracting database operations
- `server/replitAuth.ts`: Authentication setup and middleware
- `server/db.ts`: Database connection and Drizzle configuration

### Data Storage

**Database: PostgreSQL via Neon Serverless**
- WebSocket-based connection pooling for serverless environments
- Drizzle ORM with type-safe query builder

**Schema Design:**

*Users Table:*
- Core user profile (email, name, alias, avatar)
- Points system for gamification
- Timestamps for account tracking

*Memories Table:*
- Title, content, media URLs (photos/audio/video)
- Memory date and location metadata
- Privacy settings (public/private/shared)
- Engagement metrics (likes, comments count)

*Emotions Table:*
- Predefined emotion types with icons and colors
- Used for tagging memories and candles
- Examples: Alegría, Amor, Nostalgia, Calma, Aventura

*Memory-Emotion Junction:*
- Many-to-many relationship between memories and emotions

*Social Features:*
- Comments table with user references and memory associations
- Likes table for tracking memory appreciation
- User badges for achievements

*Gamification:*
- Badges table with criteria and point rewards
- User badges for tracking unlocked achievements
- Challenges with completion tracking

*E-commerce:*
- Candles table with emotion associations
- SKU generation based on scent combinations
- Pricing with IVA (19% Colombian tax) included

**Migration Strategy:**
- Drizzle Kit for schema migrations
- Migration files stored in `/migrations` directory
- Schema source in `shared/schema.ts` for code sharing

### External Dependencies

**Third-Party Services:**
- **Neon Database**: Serverless PostgreSQL hosting with WebSocket support
- **Replit Auth**: OpenID Connect provider for user authentication
- **Replit Development Tools**: 
  - Vite plugin for runtime error overlay
  - Cartographer for dependency visualization
  - Dev banner for development environment indication

**NPM Packages:**
- **UI/UX**: Radix UI primitives, cmdk, react-day-picker, embla-carousel
- **Forms**: React Hook Form with Zod resolvers for validation
- **Date Handling**: date-fns with Spanish locale support
- **Utilities**: class-variance-authority, clsx, tailwind-merge for styling
- **Database**: Drizzle ORM, @neondatabase/serverless, ws for WebSocket connections
- **Session**: express-session with connect-pg-simple for PostgreSQL storage

**Asset Management:**
- Static assets served from `/attached_assets` directory
- Vite alias configuration for asset imports
- Support for user-uploaded media (implementation pending)

**Environment Variables:**
- `DATABASE_URL`: PostgreSQL connection string
- `SESSION_SECRET`: Secret for session encryption
- `REPL_ID`: Replit workspace identifier
- `ISSUER_URL`: OIDC provider URL
- `REPLIT_DOMAINS`: Allowed domains for OAuth callbacks

**Build and Deployment:**
- Development: `tsx` for TypeScript execution, Vite dev server with HMR
- Production: esbuild for server bundling, Vite for client static assets
- Static files served from `dist/public`, server bundle in `dist/index.js`