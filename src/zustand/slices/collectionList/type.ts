import type { TCollection } from 'Zustand/entityTypes/collection';

import type { COLLECTION_STORE_KEYS } from './constants';

export type TCollectionListSliceState = {
	collectionList: TCollectionList;
	collectionListDataLoaded: Record<string, boolean>;
};

export type TCollectionListSliceActions = {
	setCollectionList: (collectionList: TCollectionList) => void;
	addCollectionList: (
		key: string,
		cityCode: string,
		collections: TCollection[],
	) => void;
	setCollectionListDataLoaded: (key: string, loaded: boolean) => void;
};

export type TCollectionListSliceLoaders = {
	loadTopCollectionsByCity: (options: {
		cityCode: string;
		language: string;
		currency: string;
		limit: number;
		categoryId?: string;
		subCategoryId?: string;
		personaAffinityId?: number;
	}) => Promise<void>;
	loadSimilarCollectionsByCollectionId: (options: {
		collectionId: string;
		language?: string;
		currency?: string;
		limit?: number;
		secondaryCityCode?: string;
	}) => Promise<void>;
	loadNearbyDestinationsByCityAndSubcategory: (options: {
		cityCode: string;
		subCategoryId: string;
		currentCollectionId?: string;
		language?: string;
		currency?: string;
		limit?: number;
	}) => Promise<void>;
};

export type TCollectionListSlice = TCollectionListSliceState &
	TCollectionListSliceActions &
	TCollectionListSliceLoaders;

export type TCollectionList = {
	[key in (typeof COLLECTION_STORE_KEYS)[keyof typeof COLLECTION_STORE_KEYS]]?: {
		[cityCode: string]: string[];
	};
};
