import { createZStore } from 'Zustand/createStore';
import type { TStoreState } from 'Zustand/type';

import { sanitizeUndefinedForNextJson } from 'Utils/sanitizeNextSerializable';

type TServerZustandStore = ReturnType<typeof createZStore> & {
	serialize: () => Partial<TStoreState>;
};

/**
 * True if the value is one of the structural "empty defaults" that every
 * Zustand slice reconstructs on the client via createZStore. Sending these
 * over the wire in __NEXT_DATA__ is redundant payload that bloats the HTML
 * and adds JSON.parse cost during hydration.
 *
 * We deliberately do NOT skip falsy primitives (0, false, ''): a slice may
 * legitimately set those as meaningful values, and keeping them avoids any
 * risk of the client recomputing a different default.
 */
const isEmptyDefault = (value: unknown): boolean => {
	if (value === null || value === undefined) return true;
	if (Array.isArray(value)) return value.length === 0;
	if (typeof value === 'object') {
		const proto = Object.getPrototypeOf(value);
		const isPlain = proto === Object.prototype || proto === null;
		return isPlain && Object.keys(value as object).length === 0;
	}
	return false;
};

const serializeStoreState = (store: ReturnType<typeof createZStore>) => {
	const state = store.getState();
	const result: Record<string, unknown> = {};
	for (const key of Object.keys(state)) {
		const value = (state as Record<string, unknown>)[key];
		if (typeof value === 'function') continue;
		if (isEmptyDefault(value)) continue;
		result[key] = sanitizeUndefinedForNextJson(value);
	}
	return result as Partial<TStoreState>;
};

export const createServerZustandStore = (
	initState: Partial<TStoreState> = {},
): TServerZustandStore => {
	const store = createZStore(initState) as TServerZustandStore;

	store.serialize = () => serializeStoreState(store);

	return store;
};
