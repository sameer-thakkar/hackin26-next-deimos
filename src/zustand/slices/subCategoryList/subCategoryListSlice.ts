import type { TStateCreator } from 'Zustand/type';

import { subCategoryListStoreActions } from './actions';
import { subCategoryListStoreState } from './state';
import type { TSubCategoryListSlice } from './types';

/**
 * Sub category list slice for Zustand store that manages sub category list state and actions.
 * Stores the sub category list by key.
 */
export const subCategoryListSlice: TStateCreator<TSubCategoryListSlice> = (
	set,
	get,
	store,
) => ({
	...subCategoryListStoreState(set, get, store),
	...subCategoryListStoreActions(set, get, store),
});
