import type { TStateCreator } from 'Zustand/type';

import { productStoreActions } from './actions';
import { productStoreLoaders } from './loaders';
import { productStoreState } from './state';
import type { TProductSlice } from './type';

/**
 * Product slice for Zustand store that manages product state and actions.
 * Stores the products by ID.
 */
export const productSlice: TStateCreator<TProductSlice> = (
	set,
	get,
	store,
) => ({
	...productStoreState(set, get, store),
	...productStoreActions(set, get, store),
	...productStoreLoaders(set, get, store),
});
