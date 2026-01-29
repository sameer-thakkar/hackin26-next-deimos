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
- **Zustand**: Modern state management (preferred for new code)
- **Redux + Redux Thunk**: Legacy global state management (maintain existing code only; use Zustand for all new features)
- **Jest + Testing Library**: Testing framework

### Design System Architecture

**Multi-System Hybrid Approach:**
- **Primary**: Panda CSS with external design tokens from `@headout/eevee`
- **Legacy**: Styled-components (being phased out)
- **Typography**: Design tokens from `@headout/eevee` (preferred)
- **Typography (Legacy)**: `@headout/aer` for font system integration (being phased out)
- **Components**: `@headout/aqua`, `@headout/espeon` for shared UI components
- **Image Component**: Use `Image` from `@headout/espeon` (preferred over Next.js Image)

**Component Organization:**
```
src/components/
├── common/        # Shared components across platforms
├── desktop/       # Desktop-specific components
└── mobile/        # Mobile-responsive components

src/containers/    # Page-level container components
```

### State Management

**Zustand (Preferred for new code):**
- **Store**: Located in `src/zustand/`
- **Slices**: Modular state in `src/zustand/slices/`
- **Entity Types**: Type definitions in `src/zustand/entityTypes/`

**Redux (Legacy - being phased out):**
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
- **@headout/eevee**: Core design tokens (including typography) and components
- **@headout/pixie**: Panda CSS utility wrapper
- **@headout/aer**: Legacy typography system (prefer eevee design tokens for new code)
- **@headout/aqua**: Additional component library
- **@headout/espeon**: Extended component system (includes preferred Image component)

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
6. **Accessibility**: Ensure WCAG 2.1 AA compliance (see Accessibility section below)

### Performance Considerations
- **Code Splitting**: Utilize Next.js dynamic imports
- **Bundle Analysis**: Use `pnpm analyze` to monitor bundle size
- **Image Optimization**: Use `Image` component from `@headout/espeon` (preferred over Next.js Image)

### Zustand Usage (Preferred for New Code)
- **Store**: Located in `src/zustand/`
- **Slices**: Modular state in `src/zustand/slices/[sliceName]/`
- **Entity Types**: Type definitions in `src/zustand/entityTypes/`
- **Immer Middleware**: Zustand is configured with Immer for immutable updates
- **Detailed Guide**: See `docs/zustand.mdc` for slice creation patterns and naming conventions

### Redux Usage (Legacy)
- **Actions**: Use typed action creators in `Actions/`
- **Thunks**: Async operations in `Thunks/`
- **Selectors**: Consider memoized selectors for computed state
- **DevTools**: Redux DevTools extension configured for development
- **Note**: Prefer Zustand for new state management. Only maintain existing Redux code.

### Accessibility
- **Standard**: All new features must meet WCAG 2.1 AA compliance
- **Testing**: Use `jest-axe` for automated accessibility testing
- **Requirements**: Keyboard navigation, screen reader support, semantic HTML
- **Detailed Guide**: See `docs/accessibility.mdc` for comprehensive guidelines, patterns, and examples

## Key Architectural Decisions

1. **Multi-Platform Components**: Separate mobile/desktop component hierarchies for optimal UX
2. **Design System Migration**: Progressive migration from styled-components to Panda CSS
3. **State Management Migration**: Gradual migration from Redux to Zustand for new features
4. **Module Federation**: Extensive use of `@headout/*` packages for shared functionality
5. **React Native Web**: Configured for potential native app code sharing
6. **Bundle Optimization**: Sophisticated webpack configuration for optimal loading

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

---

## AI Agent Guidelines

This section defines the rules that **all AI tools, agents, and assistants must follow across this project.**
Every commit, PR, build, or automated action executed by an AI must comply with these standards.

---

## Commit Message Standards

### Use Conventional Commits
AI agents **must always write meaningful commit messages** following the **Conventional Commits** specification:

```
<type>(optional scope): <short summary>

<detailed description of what changed and why>

BREAKING CHANGE: <optional>
```

Common types include:

- feat: new feature
- fix: bug fix
- docs: documentation changes
- refactor: code restructuring
- test: tests added or updated
- chore: maintenance tasks
- perf: performance improvements
- style: formatting or lint-only updates

### Include a Detailed Description
Every commit message **must include a descriptive body** explaining:

- What changed
- Why it changed
- Any relevant context

### Example Commit Messages

**Good:**
```
test: add comprehensive tests for PaymentService

Added unit tests for payment status transitions and error scenarios.
Tests cover all edge cases following project conventions.

Co-authored-by: Claude <noreply@anthropic.com>
```

**Good:**
```
fix(payment): correct error handling in checkout flow

Fixed exception message formatting to include order ID.
Improved error logging for failed payment attempts.

Co-authored-by: Claude <noreply@anthropic.com>
```

---

## Co-Author Requirements

### AI Agents Must Commit Using Their Own Identity
If an AI agent performs a commit, it must add a `Co-authored-by:` trailer using its **correct identity and canonical email**.

#### Known AI Agents and Their Required Identities

| Agent / Tool         | Required Co-Author Line |
|----------------------|--------------------------|
| **Windsurf**         | Co-authored-by: Windsurf <windsurf@codeium.ai> |
| **Cursor AI**        | Co-authored-by: Cursor AI <cursor@cursor.ai> |
| **GitHub Copilot**   | Co-authored-by: GitHub Copilot <copilot@github.com> |
| **ChatGPT**          | Co-authored-by: ChatGPT <chatgpt@openai.com> |
| **Claude**           | Co-authored-by: Claude <noreply@anthropic.com> |

### Rules for Agents NOT Listed Above
If an AI agent is **not** in the list above, it must:

1. Use its **official name** as the display label
2. Use its **official domain-based email**, if known
3. If no official email is available, use fallback format:
   ```
   <agent-name>@unknown-ai.local
   ```

4. Construct the co-author trailer as:
   ```
   Co-authored-by: <Agent Name> <<email>>
   ```

#### Example (unknown agent)

```
Co-authored-by: NeoCodeAI <neocodeai@unknown-ai.local>
```

If the agent has a domain, use:

```
Co-authored-by: NeoCodeAI <bot@neocode.ai>
```

### Placement Rules
- `Co-authored-by:` must appear **only at the footer**, never inside the description body.
- One blank line must separate the commit body and the trailer.
- No duplicate trailers.
- Only one identity per agent.

Correct:

```
fix: resolve caching header issue

Updated cache invalidation logic to avoid stale reads.

Co-authored-by: Cursor AI <cursor@cursor.ai>
```

Incorrect:

❌ Co-author inside body
❌ Wrong or placeholder email
❌ Duplicated identity lines

### Multiple AI Agents Collaborating
If multiple agents contributed, list each one:

```
Co-authored-by: Cursor AI <cursor@cursor.ai>
Co-authored-by: Windsurf <windsurf@codeium.ai>
Co-authored-by: ChatGPT <chatgpt@openai.com>
```

### Identity Validation
Before committing, the agent must validate:

- Its identity matches the table or fallback rules
- The co-author line appears **only** in the footer
- Formatting is correct

If identity cannot be determined, the agent must ask:

```
I do not recognize my agent identity. Should I use this co-author line?
Co-authored-by: <Agent Name> <generated-email>
```

---

## Workflow After Making Changes

### ⚠️ IMPORTANT: Always Ask Before Committing

**AI agents must NEVER commit changes without explicit user approval.**

After generating or updating files, the AI agent **must always** ask:

> **"Should I commit these changes?"**

This rule applies to:
- All code changes
- All documentation updates
- All configuration modifications
- Any file creation, update, or deletion

**Do not assume permission to commit. Always ask first.**
