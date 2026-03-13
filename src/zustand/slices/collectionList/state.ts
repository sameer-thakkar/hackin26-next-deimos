import type { TStateCreator } from 'Zustand/type';

import type { TCollectionList, TCollectionListSliceState } from './type';

export const collectionListStoreState: TStateCreator<
	TCollectionListSliceState
> = () => ({
	collectionList: {} as TCollectionList,
	collectionListDataLoaded: {},
});
