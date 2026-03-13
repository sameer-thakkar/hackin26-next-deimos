import type { TStateCreator } from 'Zustand/type';

import type { TCollectionRankingSliceActions } from './types';

export const collectionRankingStoreActions: TStateCreator<
	TCollectionRankingSliceActions
> = set => ({
	addCollectionRankingsByCity: (cityCode: string, collectionIds: string[]) =>
		set(state => {
			state.collectionRankingsByCity[cityCode] = collectionIds;
		}),
	setCollectionRankingsDataLoaded: (cityCode: string, loaded: boolean) =>
		set(state => {
			state.collectionRankingsDataLoaded[cityCode] = loaded;
		}),
});
