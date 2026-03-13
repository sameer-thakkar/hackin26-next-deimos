import type { TStateCreator } from 'Zustand/type';

import { collectionListStoreActions } from './actions';
import { collectionListStoreLoaders } from './loaders';
import { collectionListStoreState } from './state';
import type { TCollectionListSlice } from './type';

/**
 * Collection list slice for Zustand store that manages collection list by city state and actions.
 * Stores the collection list.
 */
export const collectionListSlice: TStateCreator<TCollectionListSlice> = (
	set,
	get,
	store,
) => ({
	...collectionListStoreState(set, get, store),
	...collectionListStoreActions(set, get, store),
	...collectionListStoreLoaders(set, get, store),
});
