import type { TCollection } from 'Zustand/entityTypes/collection';

import type { COLLECTION_STORE_KEYS } from './constants';

export type TCollectionListByCitySliceState = {
	collectionListByCity: TCollectionListByCity;
};

export type TCollectionListByCitySliceActions = {
	setCollectionList: (collectionList: TCollectionListByCity) => void;
	addCollectionListByCity: (
		key: string,
		cityCode: string,
		collections: TCollection[],
	) => void;
};

export type TCollectionListByCitySlice = TCollectionListByCitySliceState &
	TCollectionListByCitySliceActions;

export type TCollectionListByCity = {
	[key in (typeof COLLECTION_STORE_KEYS)[keyof typeof COLLECTION_STORE_KEYS]]?: {
		[cityCode: string]: string[];
	};
};
