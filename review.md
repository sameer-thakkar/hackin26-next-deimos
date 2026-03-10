# Code Review Guidelines

This document defines the standards and expectations for code reviews in the next-deimos repository. It applies to both human reviewers and AI-powered review bots.

---

## General Principles

-   **Correctness first**: Does the code do what it claims? Are edge cases handled?
-   **Clarity over cleverness**: Code should be readable and self-documenting. Avoid unnecessarily complex abstractions.
-   **Consistency**: Follow existing project patterns. Deviations should be intentional and justified.
-   **Small, focused PRs**: Each PR should address a single concern. Large PRs should be broken down.

---

## TypeScript & Type Safety

-   All new code must be written in TypeScript with strict mode compliance.
-   Use `type` over `interface` for consistency. Prefix type names with `T` (e.g., `TProductCard`, `TBookingState`).
-   Use `import type` for type-only imports.
-   Avoid `any`. Use `unknown` when the type is genuinely indeterminate, then narrow it.
-   Ensure generic types are constrained where possible.
-   No unused variables or parameters (`noUnusedParameters` is enabled).

---

## Import Standards

-   **Always use absolute imports** for files outside the current directory. Use the project's path aliases (`Components/*`, `Utils/*`, `Hooks/*`, `Constants/*`, etc.).
-   Relative imports are acceptable only for files within the same directory or immediate subdirectories.
-   Follow the enforced import sorting order:
    1. React/Next.js and external packages
    2. `@headout/*` packages
    3. Internal modules (Server, HOC, Containers, Components, etc.)
    4. Redux modules (Store, Thunks, Actions, Reducers, ReduxTypes)
    5. Constants and Static files
    6. Relative imports

---

## Styling

-   **New components must use Panda CSS** via `@headout/pixie`. Do not introduce new styled-components.
-   Use design tokens from `@headout/eevee` for spacing, colors, radii, typography, etc.
-   If an arbitrary value is unavoidable, wrap it in square brackets for Panda CSS strict mode (e.g., `fontSize: '[13px]'`).
-   Existing styled-components can be maintained but **must be migrated** to Panda CSS when any of the following are true:
    -   The file is being significantly refactored (touching >50% of its styled components)
    -   3 or more new style declarations are being added to an existing styled-component file
    -   A component is being rewritten or restructured as part of the PR
    -   Otherwise, leaving existing styled-components in place is acceptable.
-   Use `css()` for simple styles, `cva()` for single-element components with variants, and `sva()` for multi-slot component variants.

---

## State Management

-   **New features must use Zustand**, not Redux. Redux is legacy and only maintained for existing code.
-   Zustand stores live in `src/zustand/slices/`. Follow the existing slice creation pattern (see `docs/zustand.mdc`).
-   Zustand is configured with Immer — use Immer-style mutations inside `set()`.
-   When touching Redux code, do not expand its footprint. If the change is substantial, consider migrating the slice to Zustand.

---

## Component Architecture

-   Components are organized into `common/`, `desktop/`, and `mobile/` directories. Respect this separation.
-   Page-level logic belongs in `src/containers/`, not in components.
-   Use the `Image` component from `@headout/espeon`, not `next/image`.
-   Prefer composition over inheritance. Break large components into smaller, testable units.
-   Avoid prop drilling more than 2 levels deep — use state management instead.

---

## DRY & Code Reuse

-   Repeated logic must be extracted into shared utilities, hooks, or components.
-   Before adding a new utility function, check if an equivalent already exists in `src/utils/` or `@headout/*` packages.
-   Shared UI patterns should live in `src/components/common/`.
-   Magic numbers and hardcoded strings should be extracted into named constants.

---

## Accessibility (WCAG 2.1 AA)

-   Every new component must meet WCAG 2.1 AA compliance.
-   Use semantic HTML elements (`button`, `nav`, `main`, `section`, `article`, etc.) over generic `div`/`span`.
-   All interactive elements must be keyboard navigable.
-   Images must have meaningful `alt` text (or `alt=""` for decorative images).
-   Form inputs must have associated labels.
-   Color contrast ratios must meet AA standards (4.5:1 for normal text, 3:1 for large text).
-   ARIA attributes should supplement, not replace, semantic HTML.
-   Test with `jest-axe` for automated checks. See `docs/accessibility.mdc` for detailed patterns.

---

## Internationalization (i18n)

-   **No hardcoded UI strings.** All user-facing text must use translation keys.
-   If a PR introduces visible text without a translation key, flag it.
-   Check that new keys follow existing naming conventions.

---

## Performance

-   Use `next/dynamic` for code splitting non-critical components. Always include a Webpack chunk name via the `/* webpackChunkName: "..." */` magic comment to keep bundle analysis readable (e.g., `const MyComponent = dynamic(() => import(/* webpackChunkName: "MyComponent" */ 'Components/MyComponent'))`).
-   Avoid importing large libraries at the top level if they're only used conditionally.
-   Memoize expensive computations with `useMemo` and callbacks with `useCallback` — but only when there's a measurable benefit, not preemptively.
-   Ensure all React hook dependency arrays (`useEffect`, `useMemo`, `useCallback`, etc.) are complete and correct. Missing or stale dependencies should be caught during review.

---

## Analytics & Tracking

-   New user interactions (button clicks, form submissions, page views, etc.) must fire corresponding tracking events.
-   Follow existing analytics patterns in the codebase.
-   Verify event names and properties match the analytics spec.

---

## Environment Variables

-   If a new environment variable is introduced, it must be documented.
-   Ensure the variable is added to the appropriate `.env.*` files.
-   Sensitive values must never be committed — use environment-level secrets.

---

## Error Handling

-   Async operations must have proper error handling (try/catch, `.catch()`, error boundaries).
-   User-facing errors should show meaningful messages, not raw error strings.
-   API errors should be logged with enough context for debugging.
-   No silent failures — every catch block should either handle or re-throw.

---

## Console & Logging

-   `console.log` is treated as an ESLint error. Remove all debugging logs before PR.
-   Use proper logging utilities for production-worthy logging.
