import type { TCollection } from 'Zustand/entityTypes/collection';
import type { TProduct } from 'Zustand/entityTypes/product';
import type { TStateCreator, TStoreState } from 'Zustand/type';

import {
	SEARCH_COLLECTION_CARDS_KEY,
	SEARCH_PRODUCT_CARDS_KEY,
	SEARCH_WORLDWIDE_PRODUCT_CARDS_KEY,
} from './constants';
import type {
	TProductCardsBucketKey,
	TSearchMode,
	TSearchProductCardFilters,
	TSearchProductCardsBucket,
	TSearchResultsActions,
} from './types';

const writeProductsToBucket = (
	state: TStoreState,
	bucketKey: TProductCardsBucketKey,
	products: TProduct[],
	mode: 'replace' | 'append',
	isLoaded: boolean,
) => {
	const bucket: TSearchProductCardsBucket = state[bucketKey];
	const idSet = new Set(mode === 'append' ? bucket.items : []);

	products.forEach(product => {
		state.products[product.id] = {
			...state.products[product.id],
			...product,
		};
		idSet.add(String(product.id));
	});

	bucket.items = Array.from(idSet);
	bucket.isLoaded = isLoaded;
};

const writeCollectionsToBucket = (
	state: TStoreState,
	collections: TCollection[],
	mode: 'replace' | 'append',
	isLoaded: boolean,
) => {
	const bucket = state.searchCollectionCards;
	const idSet = new Set(mode === 'append' ? bucket.items : []);

	collections.forEach(collection => {
		state.collections[collection.id] = {
			...state.collections[collection.id],
			...collection,
		};
		idSet.add(String(collection.id));
	});

	bucket.items = Array.from(idSet);
	bucket.isLoaded = isLoaded;
};

export const searchResultsStoreActions: TStateCreator<
	TSearchResultsActions
> = set => ({
	setSearchProductCards: (products: TProduct[], isLoaded: boolean) =>
		set(state => {
			writeProductsToBucket(
				state,
				'searchProductCards',
				products,
				'replace',
				isLoaded,
			);
		}),
	appendSearchProductCards: (products: TProduct[]) =>
		set(state => {
			writeProductsToBucket(
				state,
				'searchProductCards',
				products,
				'append',
				true,
			);
		}),
	setSearchWorldwideProductCards: (products: TProduct[], isLoaded: boolean) =>
		set(state => {
			writeProductsToBucket(
				state,
				'searchWorldwideProductCards',
				products,
				'replace',
				isLoaded,
			);
		}),
	appendSearchWorldwideProductCards: (products: TProduct[]) =>
		set(state => {
			writeProductsToBucket(
				state,
				'searchWorldwideProductCards',
				products,
				'append',
				true,
			);
		}),
	setSearchCollectionCards: (collections: TCollection[], isLoaded: boolean) =>
		set(state => {
			writeCollectionsToBucket(state, collections, 'replace', isLoaded);
		}),
	appendSearchCollectionCards: (collections: TCollection[]) =>
		set(state => {
			writeCollectionsToBucket(state, collections, 'append', true);
		}),
	setSearchProductCardFilters: (
		filters: Pick<TSearchProductCardFilters, 'cities' | 'subcategories'>,
		isLoaded: boolean,
	) =>
		set(state => {
			state.searchProductCardFilters.cities = filters.cities;
			state.searchProductCardFilters.subcategories =
				filters.subcategories;
			state.searchProductCardFilters.isLoaded = isLoaded;
		}),
	setSearchProductCardsLoading: (isLoading: boolean) =>
		set(state => {
			state.searchProductCards.isLoading = isLoading;
		}),
	setSearchWorldwideProductCardsLoading: (isLoading: boolean) =>
		set(state => {
			state.searchWorldwideProductCards.isLoading = isLoading;
		}),
	setSearchCollectionCardsLoading: (isLoading: boolean) =>
		set(state => {
			state.searchCollectionCards.isLoading = isLoading;
		}),
	setSearchProductCardFiltersLoading: (isLoading: boolean) =>
		set(state => {
			state.searchProductCardFilters.isLoading = isLoading;
		}),
	setSearchMode: (mode: TSearchMode) =>
		set(state => {
			state.searchMode = mode;
		}),
	resetSearchResults: () =>
		set(state => {
			state.searchProductCards = {
				items: [],
				isLoaded: false,
				isLoading: false,
			};
			state.searchWorldwideProductCards = {
				items: [],
				isLoaded: false,
				isLoading: false,
			};
			state.searchCollectionCards = {
				items: [],
				isLoaded: false,
				isLoading: false,
			};
			state.searchProductCardFilters = {
				cities: [],
				subcategories: [],
				isLoaded: false,
				isLoading: false,
			};
			state.searchMode = null;
			delete state.paginationListMetadata.productList[
				SEARCH_PRODUCT_CARDS_KEY
			];
			delete state.paginationListMetadata.productList[
				SEARCH_WORLDWIDE_PRODUCT_CARDS_KEY
			];
			delete state.paginationListMetadata.collectionList[
				SEARCH_COLLECTION_CARDS_KEY
			];
		}),
});
