import { collectionRankingStoreLoaders } from 'Zustand/slices/collectionRanking/loaders';
import type { TStateCreator } from 'Zustand/type';

import { collectionRankingStoreActions } from './actions';
import { collectionRankingStoreState } from './state';
import type { TCollectionRankingSlice } from './types';

/**
 * Collection ranking slice for Zustand store that manages collection rankings by city.
 * Stores the ranked collection IDs by city code.
 */
export const collectionRankingSlice: TStateCreator<TCollectionRankingSlice> = (
	set,
	get,
	store,
) => ({
	...collectionRankingStoreState(set, get, store),
	...collectionRankingStoreActions(set, get, store),
	...collectionRankingStoreLoaders(set, get, store),
});
