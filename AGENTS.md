# AGENTS.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Next Deimos is Headout's web frontend, built with Next.js 14+ and TypeScript. It's a complex travel/entertainment platform handling tours, experiences, and bookings with a sophisticated design system architecture.

## Development Commands

### Essential Commands
- `pnpm dev` - Start development server (includes Panda CSS watch mode)
- `pnpm build` - Production build with environment setup
- `pnpm start` - Start production server
- `pnpm test` - Run Jest tests with coverage
- `pnpm test:watch` - Run tests in watch mode
- `pnpm lint` - Run ESLint via Next.js
- `pnpm lint:fix` - Auto-fix linting issues
- `pnpm type-check` - TypeScript type checking without emit

### Specialized Commands
- `pnpm test:watch:debug` - Debug tests with jest-preview
- `pnpm analyze` - Bundle analysis (set ANALYZE=true)
- `pnpm setupEnvLocal` - Environment configuration based on APP_ENV

### Panda CSS
- Panda CSS generates styles automatically during `pnpm dev`
- Manual generation: `panda codegen`
- Output directory: `styled-system/`

## Architecture Overview

### Core Technologies
- **Next.js 14+**: App router with Pages directory structure
- **TypeScript**: Strict configuration with comprehensive type checking
- **Panda CSS**: Modern CSS-in-JS with design tokens (transitioning from styled-components)
- **Redux + Redux Thunk**: Global state management
- **React Query**: Server state management and caching
- **Jest + Testing Library**: Testing framework

### Design System Architecture

**Multi-System Hybrid Approach:**
- **Primary**: Panda CSS with external design tokens from `@headout/eevee`
- **Legacy**: Styled-components (being phased out)
- **Typography**: `@headout/aer` for font system integration
- **Components**: `@headout/aqua`, `@headout/espeon` for shared UI components

**Component Organization:**
```
src/components/
├── common/        # Shared components across platforms
├── desktop/       # Desktop-specific components
└── mobile/        # Mobile-responsive components

src/containers/    # Page-level container components
```

### State Management
- **Redux Store**: Global application state in `src/store/`
- **Actions**: `src/actions/` - Action creators
- **Reducers**: `src/reducers/` - State reducers
- **Thunks**: `src/thunks/` - Async action creators
- **Types**: `src/reduxTypes/` - Redux TypeScript definitions

### Import Path Aliases
Critical import aliases defined in `tsconfig.json`:
- `Assets/*` → `src/assets/*`
- `Components/*` → `src/components/*`
- `Containers/*` → `src/containers/*`
- `Utils/*` → `src/utils/*`
- `Hooks/*` → `src/hooks/*`
- `Static/*` → `public/static/*`
- `Constants/*` → `src/constants/*`
- `Actions/*`, `Reducers/*`, `Thunks/*` → Redux directories

### External Dependencies Architecture
- **@headout/eevee**: Core design tokens and components
- **@headout/pixie**: Panda CSS utility wrapper
- **@headout/aer**: Typography system
- **@headout/aqua**: Additional component library
- **@headout/espeon**: Extended component system

## Code Style and Standards

### Styling Approach
**Current Migration Strategy**: Transitioning from styled-components to Panda CSS

**Preferred (Modern) Panda CSS:**
```tsx
import { css, sva } from '@headout/pixie'

// Simple styles
const buttonStyle = css({ padding: 'space.16', borderRadius: 'radius.8' })

// Complex component with slots
const tooltipStyles = sva({
  slots: ['container', 'icon', 'content'],
  base: { container: { display: 'flex', gap: 'space.8' } }
})
```

**Legacy (Avoid for new code):**
```tsx
import styled from 'styled-components'
// Only maintain existing styled-components, don't create new ones
```

### Import Sorting Rules
ESLint enforces strict import ordering:
1. React/Next and external packages
2. @headout packages
3. Internal modules (Server, HOC, Containers, Components, etc.)
4. Redux modules (Store, Thunks, Actions, Reducers, ReduxTypes)
5. Constants and Static files
6. Relative imports

### TypeScript Standards
- **Strict mode enabled**: `noImplicitAny`, `noUnusedParameters`
- **Consistent type imports**: Use `import type` for type-only imports
- **No console statements**: Console.log treated as error (use proper logging)

## Testing Strategy

### Test Structure
- **Unit Tests**: Component testing with React Testing Library
- **Setup**: `tests/setup.ts` and `tests/setupTranslation.ts`
- **Mocks**: Extensive mocks in `__mocks__/` and `src/constants/mocks/`
- **Coverage**: Low thresholds currently set (0%) - opportunity for improvement

### Test Commands
- Run specific test: `pnpm test -- ComponentName.test.tsx`
- Watch mode: `pnpm test:watch`
- Coverage report: `pnpm test:coverage`

## Environment and Configuration

### Environment Setup
Environment managed via `APP_ENV` variable:
- `development` (default) → `.env.development`
- `test` → `.env.test`
- `stage` → `.env.stage`
- `production` → `.env.production`

### Key Configuration Files
- `next.config.mjs`: Next.js configuration with module transpilation
- `panda.config.ts`: Design system configuration
- `jest.config.js`: Test configuration with extensive ES module handling
- `.eslintrc`: Comprehensive linting rules

## Development Guidelines

### Component Development
1. **Use TypeScript**: All new components should be fully typed
2. **Prefer Panda CSS**: Use Panda CSS for styling new components
3. **Mobile-first**: Consider responsive design from the start
4. **Test Coverage**: Write tests for new components
5. **Import Organization**: Follow ESLint import sorting rules

### Performance Considerations
- **Code Splitting**: Utilize Next.js dynamic imports
- **Bundle Analysis**: Use `pnpm analyze` to monitor bundle size
- **Image Optimization**: Use Next.js Image component with configured domains
- **Caching**: Leverage React Query for server state caching

### Redux Usage
- **Actions**: Use typed action creators in `Actions/`
- **Thunks**: Async operations in `Thunks/`
- **Selectors**: Consider memoized selectors for computed state
- **DevTools**: Redux DevTools extension configured for development

## Key Architectural Decisions

1. **Multi-Platform Components**: Separate mobile/desktop component hierarchies for optimal UX
2. **Design System Migration**: Progressive migration from styled-components to Panda CSS
3. **Module Federation**: Extensive use of `@headout/*` packages for shared functionality
4. **React Native Web**: Configured for potential native app code sharing
5. **Bundle Optimization**: Sophisticated webpack configuration for optimal loading

## Common Gotchas

- **Asset Prefix**: Comment out `assetPrefix` in `next.config.mjs` for local production builds
- **Import Paths**: Use absolute imports via TypeScript path mapping
- **Panda CSS**: Run `panda codegen` if styles aren't generating
- **Environment**: Ensure `.env.development` exists for local development
- **Module Transpilation**: `@headout/*` packages require transpilation in Next.js config

## QA and Release Process

- **QA Approval**: PRs require "QA Approved" label or test regression report
- **Conventional Commits**: Use `pnpm commit` for guided commit messages
- **Pre-commit Hooks**: ESLint and commitlint run automatically
- **Deployment**: Handled via Nimbus for all environments
