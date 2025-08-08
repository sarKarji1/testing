# Overview

This is a web application for deploying EDITH-MD WhatsApp bots to Heroku. The system provides a three-step deployment process: GitHub fork verification, bot configuration, and automated deployment. It's built as a full-stack application with a React frontend and Express backend, designed to simplify the deployment of WhatsApp bots for users who have forked the EDITH-MD repository.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Library**: Shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with a dark theme and custom space-themed design system
- **State Management**: TanStack Query (React Query) for server state management
- **Routing**: Wouter for client-side routing
- **Form Handling**: React Hook Form with Zod validation

## Backend Architecture
- **Framework**: Express.js with TypeScript
- **Data Layer**: Drizzle ORM configured for PostgreSQL with schema validation using Zod
- **Storage**: In-memory storage implementation with interface for potential database integration
- **API Design**: RESTful endpoints for fork verification and deployment management
- **Session Management**: PostgreSQL session storage using connect-pg-simple

## Database Schema
- **Users**: Basic user management with username/password authentication
- **Deployments**: Track deployment status, configuration, and progress steps
- **Fork Verifications**: Store GitHub fork verification results with repository metadata
- **Configuration**: JSON-based storage for WhatsApp bot configuration parameters

## Authentication & Authorization
- Session-based authentication using PostgreSQL for session storage
- GitHub API integration for repository fork verification
- Environment-based API token management for external service access

## Deployment Process
The application implements a multi-step deployment workflow:
1. **Fork Verification**: Validates user has forked the EDITH-MD repository from Bandah-E-Ali
2. **Configuration**: Collects WhatsApp bot configuration including session IDs, owner details, and feature flags
3. **Deployment**: Manages the deployment process to Heroku with progress tracking

## Development Environment
- **Build System**: Vite with React plugin and TypeScript support
- **Development Tools**: Runtime error overlay, hot module replacement
- **Code Quality**: TypeScript strict mode, ESLint configuration
- **Asset Management**: Centralized asset handling with path aliases

# External Dependencies

## Core Framework Dependencies
- **@neondatabase/serverless**: Serverless PostgreSQL database driver for Neon
- **drizzle-orm**: Type-safe ORM for database operations
- **drizzle-kit**: Database migration and schema management tools

## UI Component Libraries
- **@radix-ui/***: Comprehensive set of headless UI primitives for accessibility
- **@tanstack/react-query**: Server state management and caching
- **class-variance-authority**: Type-safe variant management for components
- **tailwindcss**: Utility-first CSS framework

## Form and Validation
- **react-hook-form**: Performant form library with minimal re-renders
- **@hookform/resolvers**: Resolver integrations for form validation
- **zod**: TypeScript-first schema validation

## Development and Build Tools
- **vite**: Fast build tool and development server
- **@vitejs/plugin-react**: Vite plugin for React support
- **esbuild**: Fast JavaScript bundler for production builds
- **tsx**: TypeScript execution engine for development

## External API Integrations
- **GitHub API**: Repository fork verification and metadata retrieval
- **Heroku Platform API**: Automated application deployment and management
- **PostgreSQL**: Primary database for persistent data storage

## Deployment Infrastructure
- **Neon Database**: Serverless PostgreSQL hosting
- **Heroku**: Cloud platform for application hosting
- **GitHub**: Source code repository and fork verification