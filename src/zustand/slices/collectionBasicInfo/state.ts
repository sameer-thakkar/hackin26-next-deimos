import type { TStateCreator } from 'Zustand/type';

import type { TCollectionBasicInfoSliceState } from './types';

export const collectionBasicInfoStoreState: TStateCreator<
	TCollectionBasicInfoSliceState
> = () => ({
	collectionBasicInfo: {},
});
