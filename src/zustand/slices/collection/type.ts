import type { TCollection } from 'Zustand/entityTypes/collection';

export type TCollectionSliceState = {
	collections: TCollections;
	collectionDataLoaded: Record<string, boolean>;
};

export type TCollectionSliceActions = {
	setCollections: (collections: TCollections) => void;
	addCollection: (collection: TCollection) => void;
	addCollections: (collections: TCollection[]) => void;
	setCollectionProductCardsRatingsLabelVisibility: (params: {
		collectionId: string;
		showLabel: boolean;
	}) => void;
	setCollectionDataLoaded: (collectionId: string, loaded: boolean) => void;
};

export type TCollectionSliceLoaders = {
	loadCollection: (params: {
		collectionId: string;
		cityCode?: string;
		language?: string;
		currency?: string;
	}) => Promise<void>;
};

export type TCollectionSlice = TCollectionSliceState &
	TCollectionSliceActions &
	TCollectionSliceLoaders;

export type TCollections = {
	[id: string]: TCollection;
};
