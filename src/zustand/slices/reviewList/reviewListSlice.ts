import type { TStateCreator } from 'Zustand/type';

import { reviewListStoreActions } from './actions';
import { reviewListStoreLoaders } from './loaders';
import { reviewListStoreState } from './state';
import type { TReviewListSlice } from './types';

/**
 * Review list slice for Zustand store that manages review list state and actions.
 * Stores the review list by key.
 */
export const reviewListSlice: TStateCreator<TReviewListSlice> = (
	set,
	get,
	store,
) => ({
	...reviewListStoreState(set, get, store),
	...reviewListStoreActions(set, get, store),
	...reviewListStoreLoaders(set, get, store),
});
