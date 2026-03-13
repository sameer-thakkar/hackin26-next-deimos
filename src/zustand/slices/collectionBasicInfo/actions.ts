import type { TCollectionBasicInfo } from 'Zustand/entityTypes/collectionBasicInfo';
import type { TStateCreator } from 'Zustand/type';

import type { TCollectionBasicInfoSliceActions } from './types';

export const collectionBasicInfoStoreActions: TStateCreator<
	TCollectionBasicInfoSliceActions
> = set => ({
	addCollectionBasicInfo: (
		collectionId: string,
		basicInfo: TCollectionBasicInfo,
	) => {
		set(state => ({
			collectionBasicInfo: {
				...state.collectionBasicInfo,
				[collectionId]: basicInfo,
			},
		}));
	},
});
