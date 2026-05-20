# CruiseCode

Angular 15 web application for CruiseCode customer, agent, admin, and developer-facing flows.

## Tech Stack

- Angular 15
- TypeScript
- PrimeNG
- MSAL (Azure AD B2C authentication)
- SCSS
- Karma + Jasmine
- ESLint + Prettier + Husky

## Prerequisites

- Node.js 18+ (recommended)
- npm (project uses `package-lock.json`)
- Angular CLI (optional globally, included via project scripts)

## Getting Started

1. Install dependencies:

```bash
npm install
```

2. Start local development server:

```bash
npm start
```

3. Open:

`http://localhost:4200`

## Environment Configurations

The app uses Angular file replacement by build configuration:

- `development` -> `src/environments/environment.dev.ts`
- `local` -> `src/environments/environment.local.ts`
- `stage` -> `src/environments/environment.stage.ts`
- `production` -> `src/environments/environment.prod.ts`

Examples:

```bash
# Serve with local environment
ng serve --configuration local

# Build for stage
ng build --configuration stage

# Build for production
ng build --configuration production
```

## Available Scripts

- `npm start` - Runs development server (`ng serve`)
- `npm run build` - Production-capable build using Angular defaults
- `npm run watch` - Development build in watch mode
- `npm test` - Runs unit tests with Karma/Jasmine
- `npm run lint` - Runs ESLint and auto-fixes where possible
- `npm run format` - Formats source files with Prettier

## Project Structure

Main folders:

- `src/app/features/public` - Public booking/search/checkout flows
- `src/app/features/user` - User account, booking, and payment flows
- `src/app/features/agent` - Agent-facing flows
- `src/app/features/cruisecode-admin` - CruiseCode admin functionality
- `src/app/features/developer` - Developer docs/demo/settings sections
- `src/environments` - Environment-specific runtime config
- `styles` - Shared SCSS styles and theme files

Top-level routes are configured in `src/app/app-routing.module.ts`.

## Authentication

Authentication is integrated with MSAL and Azure AD B2C. Route guards are used for protected sections (agent, user, and admin areas) with role-based access checks.

## Git Hooks

Husky hooks are configured through npm scripts:

- Pre-commit: staged formatting and lint checks
- Pre-push: build validation

If hooks are not installed after cloning, run:

```bash
npm run prepare
```

## Build Output

Compiled files are generated in:

- `dist/`

