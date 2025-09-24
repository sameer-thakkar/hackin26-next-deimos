import type { TStateCreator } from 'Zustand/type';

import { starredCategoriesAndSubCategoriesStoreActions } from './actions';
import { starredCategoriesAndSubCategoriesStoreState } from './state';
import type { TStarredCategoriesAndSubCategoriesSlice } from './types';

/**
 * Starred categories and sub categories slice for Zustand store that manages starred categories and sub categories state and actions.
 * Stores the starred categories and sub categories.
 */
export const starredCategoriesAndSubCategoriesSlice: TStateCreator<
	TStarredCategoriesAndSubCategoriesSlice
> = (set, get, store) => ({
	...starredCategoriesAndSubCategoriesStoreState(set, get, store),
	...starredCategoriesAndSubCategoriesStoreActions(set, get, store),
});
