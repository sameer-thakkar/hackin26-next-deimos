import { fetchCollectionBasicInfo } from 'Services/collections/fetchCollectionBasicInfo';
import type { TStateCreator } from 'Zustand/type';

import type { TCollectionBasicInfoSliceLoaders } from './types';

export const collectionBasicInfoStoreLoaders: TStateCreator<
	TCollectionBasicInfoSliceLoaders
> = (_, get) => ({
	loadCollectionBasicInfo: async ({
		collectionId,
		options,
	}: {
		collectionId: string;
		options?: RequestInit;
	}) => {
		const data = await fetchCollectionBasicInfo({ collectionId, options });
		const { addCollectionBasicInfo } = get();
		addCollectionBasicInfo(collectionId, data);
		return data;
	},
});
