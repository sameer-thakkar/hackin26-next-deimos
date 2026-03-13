import type { TStateCreator } from 'Zustand/type';

import { categoryListStoreActions } from './actions';
import { categoryListStoreLoaders } from './loaders';
import { categoryListStoreState } from './state';
import type { TCategoryListSlice } from './types';

/**
 * Category list slice for Zustand store that manages category list state and actions.
 * Stores the category list by key.
 */
export const categoryListSlice: TStateCreator<TCategoryListSlice> = (
	set,
	get,
	store,
) => ({
	...categoryListStoreState(set, get, store),
	...categoryListStoreActions(set, get, store),
	...categoryListStoreLoaders(set, get, store),
});
