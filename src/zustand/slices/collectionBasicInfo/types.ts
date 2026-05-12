import type { TCollectionBasicInfo } from 'Zustand/entityTypes/collectionBasicInfo';

export type TCollectionBasicInfoSliceState = {
	collectionBasicInfo: {
		[id: string]: TCollectionBasicInfo;
	};
};

export type TCollectionBasicInfoSliceActions = {
	addCollectionBasicInfo: (
		collectionId: string,
		basicInfo: TCollectionBasicInfo,
	) => void;
};

export type TCollectionBasicInfoSliceLoaders = {
	loadCollectionBasicInfo: (params: {
		collectionId: string;
		options?: RequestInit;
	}) => Promise<TCollectionBasicInfo>;
};

export type TCollectionBasicInfoSlice = TCollectionBasicInfoSliceState &
	TCollectionBasicInfoSliceActions &
	TCollectionBasicInfoSliceLoaders;
