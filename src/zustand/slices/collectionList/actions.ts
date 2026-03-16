import type { TCollection } from 'Zustand/entityTypes/collection';
import type { TStateCreator } from 'Zustand/type';

import type { TCollectionList, TCollectionListSliceActions } from './type';

export const collectionListStoreActions: TStateCreator<
	TCollectionListSliceActions
> = set => ({
	setCollectionList: (collectionList: TCollectionList) =>
		set({ collectionList }),
	addCollectionList: (
		key: string,
		cityCode: string,
		collections: TCollection[],
	) => {
		set(state => {
			if (!state.collectionList[key]) {
				state.collectionList[key] = {};
			}
			if (!state.collectionList[key][cityCode]) {
				state.collectionList[key][cityCode] = [];
			}

			const existingCollectionIds = state.collectionList[key][cityCode];
			collections.forEach(collection => {
				const existingCollection = state.collections[collection.id];
				state.collections[collection.id] = {
					...collection,
					...existingCollection,
				};
				if (!existingCollectionIds.includes(String(collection.id))) {
					existingCollectionIds.push(String(collection.id));
				}
			});
		});
	},
	setCollectionListDataLoaded: (key: string, loaded: boolean) =>
		set(state => {
			state.collectionListDataLoaded[key] = loaded;
		}),
});
