import type { TStateCreator } from 'Zustand/type';

import type { TCollections, TCollectionSliceState } from './type';

export const collectionStoreState: TStateCreator<
	TCollectionSliceState
> = () => ({
	collections: {} as TCollections,
	collectionDataLoaded: {},
});
