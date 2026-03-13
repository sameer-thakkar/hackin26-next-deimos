import type { TStateCreator } from 'Zustand/type';

import { reviewsStoreActions } from './actions';
import { reviewsStoreLoaders } from './loaders';
import { reviewsStoreState } from './state';
import type { TReviewsSlice } from './types';

/**
 * Reviews slice for Zustand store that manages reviews state and actions.
 * Stores the reviews by id.
 */
export const reviewsSlice: TStateCreator<TReviewsSlice> = (
	set,
	get,
	store,
) => ({
	...reviewsStoreState(set, get, store),
	...reviewsStoreActions(set, get, store),
	...reviewsStoreLoaders(set, get, store),
});
