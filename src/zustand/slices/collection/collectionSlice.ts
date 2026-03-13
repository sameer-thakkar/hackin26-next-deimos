import { collectionStoreLoaders } from 'Zustand/slices/collection/loaders';
import type { TStateCreator } from 'Zustand/type';

import { collectionStoreActions } from './actions';
import { collectionStoreState } from './state';
import type { TCollectionSlice } from './type';

/**
 * Collection slice for Zustand store that manages collection state and actions.
 * Stores the collections by ID.
 */
export const collectionSlice: TStateCreator<TCollectionSlice> = (
	set,
	get,
	store,
) => ({
	...collectionStoreState(set, get, store),
	...collectionStoreActions(set, get, store),
	...collectionStoreLoaders(set, get, store),
});
