import { shallowEqual, useSelector } from 'react-redux';

import type { TRootState } from 'ReduxTypes/rootState';

/**
 * Typed `useSelector` that defaults to `shallowEqual` comparison.
 *
 * react-redux v8 implements `useSelector` on top of React 18's
 * `useSyncExternalStore`. A mapper like `state => ({ a, b })` returns a fresh
 * OUTER object on every call, so the default reference equality (`Object.is`)
 * always reports "changed" and re-renders on every store tick. `shallowEqual`
 * compares that outer object field-by-field, so the component only re-renders
 * when a field actually changes reference.
 *
 * IMPORTANT: `shallowEqual` only helps if each FIELD is referentially stable for
 * the same state. A field built via `?? {}`, `?? []`, `.filter`, or `.map`
 * produces a new reference on every call, which defeats `shallowEqual` (the
 * field compares unequal every time) and, during the dispatch burst of a
 * client-side SPA transition, spirals into a `notifyNestedSubs` re-render
 * cascade that crashes with React #185 ("Maximum update depth exceeded"). The
 * fix for those cases is to stabilise the selector/field at its source (shared
 * empty constants for empty fallbacks, memoization for derived arrays), NOT to
 * add a deeper equality here (which would add comparison cost on every store
 * tick across all consumers).
 *
 * `shallowEqual` short-circuits via `Object.is` for primitive selections, so
 * primitive selectors keep their existing behaviour. Callers can still pass a
 * custom equality function as the second argument.
 */
export const useAppSelector = <TSelected>(
	selector: (state: TRootState) => TSelected,
	equalityFn: (a: TSelected, b: TSelected) => boolean = shallowEqual,
): TSelected => useSelector(selector, equalityFn);
