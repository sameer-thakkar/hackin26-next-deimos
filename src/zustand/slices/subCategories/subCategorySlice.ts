import type { TStateCreator } from 'Zustand/type';

import { subCategoryStoreActions } from './actions';
import { subCategoryStoreState } from './state';
import type { TSubCategorySlice } from './types';

/**
 * Sub category slice for Zustand store that manages sub category state and actions.
 * Stores the sub categories by id.
 */
export const subCategorySlice: TStateCreator<TSubCategorySlice> = (
	set,
	get,
	store,
) => ({
	...subCategoryStoreState(set, get, store),
	...subCategoryStoreActions(set, get, store),
});
