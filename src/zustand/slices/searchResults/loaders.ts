import { fetchSearchCollectionCards } from 'Services/search/fetchSearchCollectionCards';
import { fetchSearchProductCardFilters } from 'Services/search/fetchSearchProductCardFilters';
import { fetchSearchProductCards } from 'Services/search/fetchSearchProductCards';
import type { TStateCreator, TStoreState } from 'Zustand/type';

import {
	FILTER_TYPE_CITY,
	FILTER_TYPE_SUBCATEGORY,
	SEARCH_CAROUSEL_PRODUCTS_LIMIT,
	SEARCH_COLLECTION_CARDS_KEY,
	SEARCH_COLLECTIONS_LIMIT,
	SEARCH_GRID_PRODUCTS_INITIAL_LIMIT,
	SEARCH_PRODUCT_CARDS_KEY,
	SEARCH_WORLDWIDE_PRODUCT_CARDS_KEY,
} from './constants';
import type {
	TFilterGroup,
	TLoadSearchOrchestratorParams,
	TSearchMode,
	TSearchResultsLoaders,
} from './types';
import { isWorldwideCityCode } from './utils';

export const searchResultsStoreLoaders: TStateCreator<TSearchResultsLoaders> = (
	_,
	get,
) => ({
	loadSearchProductCards: async ({
		query,
		language,
		currencyParam,
		city,
		filterCities,
		filterSubcategoryIds,
		offset = 0,
		limit,
		isLoadMore = false,
		signal,
	}) => {
		const {
			appendSearchProductCards,
			setSearchProductCards,
			setSearchProductCardsLoading,
			setPaginationMetadata,
		} = get();
		setSearchProductCardsLoading(true);
		try {
			const { result } = await fetchSearchProductCards({
				query,
				language,
				currencyParam,
				city,
				filterCities,
				filterSubcategoryIds,
				offset,
				limit,
				signal,
			});
			const { items, total, nextOffset, nextUrl } = result.productCards;

			if (isLoadMore) appendSearchProductCards(items);
			else setSearchProductCards(items, true);

			setPaginationMetadata('productList', SEARCH_PRODUCT_CARDS_KEY, {
				total,
				nextOffset: nextOffset ?? null,
				nextUrl: nextUrl ?? null,
			});

			return {
				total,
				nextOffset: nextOffset ?? null,
				nextUrl: nextUrl ?? null,
			};
		} finally {
			if (!signal?.aborted) {
				setSearchProductCardsLoading(false);
			}
		}
	},
	loadSearchWorldwideProductCards: async ({
		query,
		language,
		currencyParam,
		excludeCities,
		offset = 0,
		limit,
		isLoadMore = false,
	}) => {
		const {
			appendSearchWorldwideProductCards,
			setSearchWorldwideProductCards,
			setSearchWorldwideProductCardsLoading,
			setPaginationMetadata,
		} = get();
		setSearchWorldwideProductCardsLoading(true);
		try {
			const { result } = await fetchSearchProductCards({
				query,
				language,
				currencyParam,
				excludeCities,
				offset,
				limit,
			});
			const { items, total, nextOffset, nextUrl } = result.productCards;

			if (isLoadMore) appendSearchWorldwideProductCards(items);
			else setSearchWorldwideProductCards(items, true);

			setPaginationMetadata(
				'productList',
				SEARCH_WORLDWIDE_PRODUCT_CARDS_KEY,
				{
					total,
					nextOffset: nextOffset ?? null,
					nextUrl: nextUrl ?? null,
				},
			);

			return {
				total,
				nextOffset: nextOffset ?? null,
				nextUrl: nextUrl ?? null,
			};
		} finally {
			setSearchWorldwideProductCardsLoading(false);
		}
	},
	loadSearchCollectionCards: async ({
		query,
		language,
		currencyParam,
		city,
		offset = 0,
		limit,
		isLoadMore = false,
	}) => {
		const {
			appendSearchCollectionCards,
			setSearchCollectionCards,
			setSearchCollectionCardsLoading,
			setPaginationMetadata,
		} = get();
		setSearchCollectionCardsLoading(true);
		try {
			const { result } = await fetchSearchCollectionCards({
				query,
				language,
				currencyParam,
				city,
				offset,
				limit,
			});
			const { items, total, nextOffset, nextUrl } =
				result.collectionCards;

			if (isLoadMore) appendSearchCollectionCards(items);
			else setSearchCollectionCards(items, true);

			setPaginationMetadata(
				'collectionList',
				SEARCH_COLLECTION_CARDS_KEY,
				{
					total,
					nextOffset: nextOffset ?? null,
					nextUrl: nextUrl ?? null,
				},
			);

			return {
				total,
				nextOffset: nextOffset ?? null,
				nextUrl: nextUrl ?? null,
			};
		} finally {
			setSearchCollectionCardsLoading(false);
		}
	},
	loadSearchProductCardFilters: async ({
		query,
		language,
		currencyParam,
		city,
	}) => {
		const {
			setSearchProductCardFilters,
			setSearchProductCardFiltersLoading,
		} = get();
		setSearchProductCardFiltersLoading(true);
		try {
			const { result } = await fetchSearchProductCardFilters({
				query,
				language,
				currencyParam,
				city,
			});
			const groups: TFilterGroup[] = result?.productCardFilters ?? [];
			const cities =
				groups.find(g => g.type === FILTER_TYPE_CITY)?.items ?? [];
			const subcategories =
				groups.find(g => g.type === FILTER_TYPE_SUBCATEGORY)?.items ??
				[];

			setSearchProductCardFilters({ cities, subcategories }, true);
		} finally {
			setSearchProductCardFiltersLoading(false);
		}
	},
	loadProductCardsWithCityContext: async ({
		cityCode,
		query,
		language,
		currencyParam,
		filterCities,
		filterSubcategoryIds,
	}) => {
		// Defensive guard for callers that pass `cityCode` directly — the
		// `worldwide` sentinel (any case) means "no city context", so delegate
		// to the worldwide orchestrator instead of sending city=worldwide.
		if (isWorldwideCityCode(cityCode)) {
			await get().loadProductCardsWithWorldwideContext({
				query,
				language,
				currencyParam,
				filterCities,
				filterSubcategoryIds,
			});
			return;
		}

		const initial = get();

		// Guard against where no search results are available for city context
		// We will switch to showing the worldwide results
		if (initial.searchMode === 'worldwide') {
			await loadSearchSectionsInMode(get, {
				mode: 'worldwide',
				query,
				language,
				currencyParam,
				filterCities,
				filterSubcategoryIds,
			});
			return;
		}

		if (
			!(
				initial.searchProductCards.isLoaded &&
				initial.searchMode === 'city'
			)
		) {
			await initial.loadSearchProductCards({
				city: cityCode,
				query,
				language,
				currencyParam,
				filterCities,
				filterSubcategoryIds,
				limit: SEARCH_GRID_PRODUCTS_INITIAL_LIMIT,
			});
		}

		const cityTotal =
			get().paginationListMetadata.productList[SEARCH_PRODUCT_CARDS_KEY]
				?.total ?? 0;

		if (cityTotal > 0) {
			// Stamp 'city' now so loadSearchSectionsInMode's skip check sees
			// (isLoaded=true, searchMode='city') and doesn't re-fire zone 1.
			get().setSearchMode('city');
			await loadSearchSectionsInMode(get, {
				mode: 'city',
				cityCode,
				query,
				language,
				currencyParam,
				filterCities,
				filterSubcategoryIds,
			});
		} else {
			// Fallback. searchMode stays null so the helper's zone 1 skip check
			// fails — it fires zone 1 (worldwide) in parallel with zone 3 +
			// filters. Stale city items get overwritten by the worldwide response.
			await loadSearchSectionsInMode(get, {
				mode: 'worldwide',
				query,
				language,
				currencyParam,
				filterCities,
				filterSubcategoryIds,
			});
		}
	},
	loadProductCardsWithWorldwideContext: async ({
		query,
		language,
		currencyParam,
		filterCities,
		filterSubcategoryIds,
	}) => {
		await loadSearchSectionsInMode(get, {
			mode: 'worldwide',
			query,
			language,
			currencyParam,
			filterCities,
			filterSubcategoryIds,
		});
	},
});

const loadSearchSectionsInMode = async (
	get: () => TStoreState,
	{
		mode,
		cityCode,
		query,
		language,
		currencyParam,
		filterCities,
		filterSubcategoryIds,
	}: TLoadSearchOrchestratorParams & { mode: Exclude<TSearchMode, null> },
) => {
	const state = get();
	const calls: Promise<unknown>[] = [];

	if (!(state.searchProductCards.isLoaded && state.searchMode === mode)) {
		calls.push(
			state.loadSearchProductCards({
				query,
				language,
				currencyParam,
				filterCities,
				filterSubcategoryIds,
				limit: SEARCH_GRID_PRODUCTS_INITIAL_LIMIT,
				...(mode === 'city' && { city: cityCode }),
			}),
		);
	}

	if (
		mode === 'city' &&
		cityCode &&
		!state.searchWorldwideProductCards.isLoaded
	) {
		calls.push(
			state.loadSearchWorldwideProductCards({
				excludeCities: [cityCode],
				query,
				language,
				currencyParam,
				limit: SEARCH_CAROUSEL_PRODUCTS_LIMIT,
			}),
		);
	}

	if (!(state.searchCollectionCards.isLoaded && state.searchMode === mode)) {
		calls.push(
			state.loadSearchCollectionCards({
				query,
				language,
				currencyParam,
				limit: SEARCH_COLLECTIONS_LIMIT,
				...(mode === 'city' && { city: cityCode }),
			}),
		);
	}

	// TODO: Temporary change for investor presentations  :')
	// if (
	// 	!(state.searchProductCardFilters.isLoaded && state.searchMode === mode)
	// ) {
	// 	calls.push(
	// 		state.loadSearchProductCardFilters({
	// 			query,
	// 			language,
	// 			currencyParam,
	// 			...(mode === 'city' && { city: cityCode }),
	// 		}),
	// 	);
	// }

	await Promise.all(calls);
	state.setSearchMode(mode);
};
