import type { TStateCreator } from 'Zustand/type';

import type { TCollectionRankingSliceState } from './types';

export const collectionRankingStoreState: TStateCreator<
	TCollectionRankingSliceState
> = () => ({
	collectionRankingsByCity: {},
	collectionRankingsDataLoaded: {},
});
