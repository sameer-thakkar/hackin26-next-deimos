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
- **Components**: `@headout/espeon` for shared UI components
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
- **@headout/espeon**: Extended component system (includes preferred Image component)

### Shallow routing (query-only URL updates)

Most listing and experience pages use `getServerSideProps`. If you stay on the **same** Next route (`router.pathname` unchanged) and only change **query** parameters — for example filters, pagination, or booking widgets synced to the URL — use **shallow routing** so Next.js does not re-run GSSP for the same shell content.

- **Preferred helpers:** `replacePageQuery`, `pushPageQuery`, and `changePageQuery` in `Utils/urlUtils`. The default is client-side URL sync (`refreshPage: false`), which avoids a server round trip. Pass `refreshPage: true` only when you deliberately need a full navigation.
- **Direct router API:** `router.push` / `router.replace` with `{ pathname: router.pathname, query: nextQuery }` must include `{ shallow: true }` as the third argument (same pattern for uppercase `Router`).

**When not to use shallow:** If a page's critical props come from GSSP and are **not** updated from `router.query` or client state after navigation, a shallow change can leave stale `pageProps`. For example, favour a full navigation when the server must supply new props for the new query (or refactor the page to read the query client-side). ESLint enforces the `router.pathname` + `shallow: true` pattern via `deimos/require-shallow-same-path-query-navigation`.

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

### Localisation (`next-intl` adapter)

The project uses a custom `next-intl`-compatible adapter on top of per-locale JSON bundles. The legacy `react-localization` / `Constants/strings` pattern has been fully removed.

**Data flow:**
```
Server/bootstrap: common server context / page helpers
                → loadCommonMessages({ lang })   ← excludes optional namespaces
                → pageProps.messages

Legal pages:    → loadMessagesWithNamespaces({ lang, includeOptionalNamespaces: [...] })
                → pageProps.messages             ← common + requested namespace

Client: _app.tsx
      → NextIntlClientProvider(locale=pageProps.lang, messages=pageProps.messages)
      → useIntlAdapter() inside React

Non-React / server utilities:
      explicit messages object
      → intlAdapter({ messages })
      → createIntlAdapter(messages)
```

**Key files:**
- `src/i18n/loadMessages.ts` — async locale bundle loader; exports `loadCommonMessages`, `loadMessagesWithNamespaces`, `loadMessages`, and `normalizeBundledLangKey`
- `src/i18n/constants.ts` — `OPTIONAL_MESSAGE_NAMESPACES` constant
- `src/i18n/types.ts` — shared i18n types including `TOptionalMessageNamespace`
- `src/i18n/useIntlAdapter.ts` — preferred React hook; builds the project adapter from `next-intl` context
- `src/i18n/intlAdapter.ts` — adapter builder for code that already has a `messages` object and cannot use hooks
- `src/i18n/createIntlAdapter.ts` — low-level wrapper around a messages object; exposes `t`, `getMessage`, `getTemplate`, `formatMessage`, `formatString`
- `src/i18n/messages/localeDynamicImports.ts` — per-locale dynamic `import()` map (never a static barrel)

**Optional message namespaces:**

Some heavy namespaces are excluded from the common bundle to keep page props small. They must be explicitly requested by pages that need them:

| Namespace | Page |
|---|---|
| `TERMS_OF_USE_CONTENT` | `pages/[lang]/terms-of-use.tsx` |
| `PRIOR_TERMS_OF_USE_CONTENT` | `pages/[lang]/prior-terms-of-use.tsx` |
| `PRIVACY_POLICY_CONTENT` | `pages/[lang]/privacy-policy/index.tsx` |
| `PRIOR_PRIVACY_POLICY_CONTENT` | `pages/[lang]/prior-privacy-policy.tsx` |

To add a new optional namespace: add it to `OPTIONAL_MESSAGE_NAMESPACES` in `src/i18n/constants.ts`, then request it via `createLegalPolicyGetServerSideProps({ includeOptionalNamespaces: ['YOUR_NAMESPACE'] })` or `loadMessagesWithNamespaces` in the page's GSSP. `TOptionalMessageNamespace` is exported from `src/i18n/types.ts`.

**Rules for agents:**
- **Never statically import all locale JSON files** — use the dynamic import map. A barrel kills code-splitting and bloats the main bundle.
- **Always use the `I18n/*` alias** (maps to `src/i18n/*`) for imports from outside `src/i18n/`. Inside `src/i18n/` use relative `./` imports.
- **There is no bundled messages cache anymore** — do not add cache priming or `getIntlFromStore`-style access back into the flow.
- **SSR (most pages)**: use `loadCommonMessages` (via the shared bootstrap) — never call `loadMessages` directly unless you explicitly need all namespaces including the optional ones.
- **SSR (legal/content pages)**: use `createLegalPolicyGetServerSideProps({ includeOptionalNamespaces: [...] })` or call `loadMessagesWithNamespaces` directly. Do not load the full bundle with `loadMessages` just to get one namespace.
- **Client hydration**: `_app.tsx` wires `pageProps.lang` and `pageProps.messages` into `NextIntlClientProvider`. Keep those two values coherent; do not mix router-derived locale with messages from a different locale.
- **React function components**: prefer `const intl = useIntlAdapter();` and call `intl.t(...)`, `intl.formatMessage(...)`, etc. Do not call `createIntlAdapter` directly inside function components.
- **React class components**: classes cannot use hooks. Wrap the class in a small function component that reads `const intl = useIntlAdapter()` and passes it as an `intl` prop to the class.
- **Outside React / server utilities / thunks**: if the code already has a `messages` object, use `intlAdapter({ messages })`. If it does not, explicitly `await loadCommonMessages({ lang })` first, then build the adapter from those messages. Do not rely on Redux or global state to discover translations implicitly.
- **Placeholders**: prefer named placeholders like `{name}` or `{count}` in all new translation strings. Legacy positional placeholders like `{0}` remain supported for backward compatibility, but do not introduce them in new code or new message keys unless you are preserving an existing contract.
- **Adapter is local-only — do not reintroduce `next-intl`'s `translate()` in the render path.** `intl.t()` resolves the template and performs `{name}` / `{0}` substitution locally inside `createIntlAdapter`. It deliberately does not call `useTranslations()` or its returned `translate()`. Reintroducing them pulls FormatJS into the hydration hot path and defeats the `useIntlAdapter` memo (the `translate` reference changes every render). If a new feature seems to need next-intl runtime, raise it explicitly rather than wiring it back in.
- **ICU plural/select is not supported.** Constructs like `{count, plural, one {…} other {…}}` or `{type, select, …}` will not render correctly — the catalog has none today. If a new string genuinely needs plural/select, extend the adapter (or load next-intl's `translate` lazily for that single call) rather than dropping ICU syntax into a JSON file expecting it to work.
- **Graceful degradation**: all adapter methods fall back to returning the key path string when messages is empty `{}` — do not add throws or hard-fail paths.
- **Tests**: for hook-based components, mock `useIntlAdapter()` or render under the existing app/provider setup. For isolated utility tests, import a locale JSON fixture and build the adapter with `createIntlAdapter(...)` or `intlAdapter({ messages })`.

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

### Server In-Memory API Caching

The project supports small, per-pod server-side API caches through `src/utils/serverInMemoryCache.ts`, backed by `lru-cache`. Use this only for server-side requests whose response is effectively shared across users and changes infrequently.

**Good candidates:**
- Public reference data that barely changes, such as city detail by city code, footer cities, domain config, guest count, and stable city lists.
- Idempotent `GET`-style service calls where the cache key fully represents the request URL, query params, locale, currency, domain, and any other response-changing input.
- Data that can safely be stale for the configured TTL. Prefer the existing 4-hour TTL unless the product owner explicitly accepts a different freshness window.
- Service-layer helpers in `src/services/**`, so thunks and GSSP loaders automatically share the same caching behavior.

**Do not use in-memory caching for:**
- User-specific, session-specific, cookie-specific, auth-specific, experiment-specific, or location-personalized responses.
- Pricing, inventory, availability, checkout, cart, payment, booking, login, or account APIs.
- Requests that depend on custom headers, request cookies, A/B allocation, geolocation, or preview/bypass flags unless those inputs are explicitly represented in the cache key and the result is still safe to share.
- Large or unbounded response sets where per-pod memory growth could become material.
- Client-side data fetching. This cache is server-only and should not be imported into browser bundles.

**Implementation rules:**
- Add caching in an individual API service, not directly inside components, page GSSPs, or Redux/Zustand actions. Thunks should call the service.
- Cache only when request options are default/safe to share. Use `hasDefaultRequestOptions(options)` when a service can receive custom request options.
- Include the final URL in the cache key and pass it as `{ url }` to `cache.get(...)` so Datadog spans include `cache.url`.
- Bound every cache with `maxEntries` and `ttlMs`; never create an unbounded module-level map.
- Return cloned values from cache utilities and avoid mutating cached service responses downstream.
- Treat the cache as per-pod best-effort optimization only. It is not shared across pods, not durable, and not a correctness layer.
- Add or update unit tests for cache hit/miss behavior and custom-option bypasses when introducing a new cached service.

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

### Dependency Security
- **Quarantine**: Third-party deps less than 14 days old are blocked at install via pnpm's `minimumReleaseAge` policy
- **Exclusions**: `@headout/*` (internal) and `@formatjs/*` (multi-maintainer monorepo) bypass quarantine; others require PR review
- **Build-script approval**: Only packages in `pnpm-workspace.yaml#allowBuilds` may run install/postinstall scripts (pnpm 11 `strictDepBuilds`)
- **Emergency overrides**: Pin a specific version into `minimumReleaseAgeExclude` via a reviewed PR — never bypass with env vars in CI
- **Detailed Guide**: See `docs/dependency-security-policy.mdc` for the full policy, exemption process, and anti-patterns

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
