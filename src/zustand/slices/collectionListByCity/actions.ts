import type { TCollection } from 'Zustand/entityTypes/collection';
import type { TStateCreator } from 'Zustand/type';

import type {
	TCollectionListByCity,
	TCollectionListByCitySliceActions,
} from './type';

export const collectionListStoreActions: TStateCreator<
	TCollectionListByCitySliceActions
> = set => ({
	setCollectionList: (collectionList: TCollectionListByCity) =>
		set({ collectionListByCity: collectionList }),
	addCollectionListByCity: (
		key: string,
		cityCode: string,
		collections: TCollection[],
	) => {
		set(state => {
			if (!state.collectionListByCity[key]) {
				state.collectionListByCity[key] = {};
			}
			if (!state.collectionListByCity[key][cityCode]) {
				state.collectionListByCity[key][cityCode] = [];
			}

			const existingCollectionIds =
				state.collectionListByCity[key][cityCode];
			collections.forEach(collection => {
				if (!existingCollectionIds.includes(String(collection.id))) {
					state.collections[collection.id] = collection;
					existingCollectionIds.push(String(collection.id));
				}
			});
		});
	},
});
