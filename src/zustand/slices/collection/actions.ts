import type { TCollection } from 'Zustand/entityTypes/collection';
import type { TStateCreator } from 'Zustand/type';

import type { TCollections, TCollectionSliceActions } from './type';

export const collectionStoreActions: TStateCreator<
	TCollectionSliceActions
> = set => ({
	setCollections: (collections: TCollections) => set({ collections }),
	addCollection: (collection: TCollection) =>
		set(state => {
			state.collections[collection.id] = collection;
		}),
	addCollections: (collections: TCollection[]) =>
		set(state => {
			collections.forEach(collection => {
				state.collections[collection.id] = collection;
			});
		}),
	setCollectionProductCardsRatingsLabelVisibility: ({
		collectionId,
		showLabel,
	}: {
		collectionId: string;
		showLabel: boolean;
	}) =>
		set(state => {
			if (state.collections[collectionId]) {
				state.collections[collectionId].showProductCardsRatingsLabel =
					showLabel;
			}
		}),
	setCollectionDataLoaded: (collectionId: string, loaded: boolean) =>
		set(state => {
			state.collectionDataLoaded[collectionId] = loaded;
		}),
});
