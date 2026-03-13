import { fetchNearbyCollectionsByCityAndSubcategory } from 'Services/collections/fetchNearbyCollectionsByCityAndSubcategory';
import { fetchSimilarCollections } from 'Services/collections/fetchSimilarCollections';
import { fetchTopCollectionsByCity } from 'Services/collections/fetchTopCollectionsByCity';
import type { TCollection } from 'Zustand/entityTypes/collection';
import { COLLECTION_STORE_KEYS } from 'Zustand/slices/collectionList';
import type { TCollectionListSliceLoaders } from 'Zustand/slices/collectionList/type';
import type { TStateCreator } from 'Zustand/type';

import { generateNearbyDestinationsStoreKey } from './utils';

export const collectionListStoreLoaders: TStateCreator<
	TCollectionListSliceLoaders
> = (_, get) => ({
	loadTopCollectionsByCity: async (options: {
		cityCode: string;
		language: string;
		currency: string;
		limit: number;
		categoryId?: string;
		subCategoryId?: string;
		personaAffinityId?: number;
	}) => {
		const { result } = await fetchTopCollectionsByCity(options);
		const { collections } = result;
		const { addCollectionList } = get();
		addCollectionList(
			COLLECTION_STORE_KEYS.CITY_TOP_COLLECTIONS,
			options.cityCode,
			collections,
		);
	},
	loadSimilarCollectionsByCollectionId: async (options: {
		collectionId: string;
		language?: string;
		currency?: string;
		limit?: number;
		secondaryCityCode?: string;
	}) => {
		try {
			const data = await fetchSimilarCollections(options);
			const {
				result: {
					collectionCards: { items: collections },
				},
			} = data;
			const { addCollectionList, setCollectionListDataLoaded } = get();
			addCollectionList(
				COLLECTION_STORE_KEYS.SIMILAR_COLLECTIONS,
				options.collectionId,
				collections,
			);
			const dataLoadedKey = `${COLLECTION_STORE_KEYS.SIMILAR_COLLECTIONS}:${options.collectionId}`;
			setCollectionListDataLoaded(dataLoadedKey, true);
		} catch (err) {
			const { setCollectionListDataLoaded } = get();
			const dataLoadedKey = `${COLLECTION_STORE_KEYS.SIMILAR_COLLECTIONS}:${options.collectionId}`;
			setCollectionListDataLoaded(dataLoadedKey, true);
			throw err;
		}
	},
	loadNearbyDestinationsByCityAndSubcategory: async (options: {
		cityCode: string;
		subCategoryId: string;
		currentCollectionId?: string;
		language?: string;
		currency?: string;
		limit?: number;
	}) => {
		const storeKey = generateNearbyDestinationsStoreKey(
			options.cityCode,
			options.subCategoryId,
		);
		const dataLoadedKey = `${COLLECTION_STORE_KEYS.NEARBY_DESTINATIONS}:${storeKey}`;
		try {
			const data = await fetchNearbyCollectionsByCityAndSubcategory(
				options,
			);
			const {
				result: {
					collectionCards: { items: collections },
				},
			} = data;

			// Filter out current collection if provided
			const currentCollectionIdNum = options.currentCollectionId
				? Number(options.currentCollectionId)
				: null;
			const filteredCollections =
				currentCollectionIdNum !== null
					? collections.filter(
							(c: TCollection) => c.id !== currentCollectionIdNum,
					  )
					: collections;

			const { addCollectionList, setCollectionListDataLoaded } = get();
			addCollectionList(
				COLLECTION_STORE_KEYS.NEARBY_DESTINATIONS,
				storeKey,
				filteredCollections,
			);
			setCollectionListDataLoaded(dataLoadedKey, true);
		} catch (err) {
			const { setCollectionListDataLoaded } = get();
			setCollectionListDataLoaded(dataLoadedKey, true);
			throw err;
		}
	},
});
