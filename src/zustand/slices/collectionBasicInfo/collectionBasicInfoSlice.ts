import type { TStateCreator } from 'Zustand/type';

import { collectionBasicInfoStoreActions } from './actions';
import { collectionBasicInfoStoreLoaders } from './loaders';
import { collectionBasicInfoStoreState } from './state';
import type { TCollectionBasicInfoSlice } from './types';

/**
 * Collection basic info slice for Zustand store that manages collection basic info state and actions.
 * Stores the collection basic info by ID.
 */
export const collectionBasicInfoSlice: TStateCreator<
	TCollectionBasicInfoSlice
> = (set, get, store) => ({
	...collectionBasicInfoStoreState(set, get, store),
	...collectionBasicInfoStoreActions(set, get, store),
	...collectionBasicInfoStoreLoaders(set, get, store),
});
