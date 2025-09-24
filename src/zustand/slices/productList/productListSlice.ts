import type { TStateCreator } from 'Zustand/type';

import { productListStoreActions } from './actions';
import { productListStoreLoaders } from './loaders';
import { productListStoreState } from './state';
import type { TProductListSlice } from './types';

/**
 * Product list slice for Zustand store that manages product list state and actions.
 * Stores the product list by key.
 */
export const productListSlice: TStateCreator<TProductListSlice> = (
	set,
	get,
	store,
) => ({
	...productListStoreState(set, get, store),
	...productListStoreActions(set, get, store),
	...productListStoreLoaders(set, get, store),
});
