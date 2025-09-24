import type { TStateCreator } from 'Zustand/type';

import { categoriesStoreActions } from './actions';
import { categoriesStoreState } from './state';
import type { TCategoriesSlice } from './types';

/**
 * Categories slice for Zustand store that manages categories state and actions.
 * Stores the categories by ID.
 */
export const categoriesSlice: TStateCreator<TCategoriesSlice> = (
	set,
	get,
	store,
) => ({
	...categoriesStoreState(set, get, store),
	...categoriesStoreActions(set, get, store),
});
