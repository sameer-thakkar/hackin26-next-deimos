import type { TCollection } from 'Zustand/entityTypes/collection';

export type TCollectionSliceState = {
	collections: TCollections;
};

export type TCollectionSliceActions = {
	setCollections: (collections: TCollections) => void;
	addCollection: (collection: TCollection) => void;
	addCollections: (collections: TCollection[]) => void;
};

export type TCollectionSlice = TCollectionSliceState & TCollectionSliceActions;

export type TCollections = {
	[id: string]: TCollection;
};
