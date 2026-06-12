import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import { shallow } from 'zustand/shallow';
import { getCollectionsByIds } from 'Zustand/slices/collection';
import { getProductsByIds } from 'Zustand/slices/product';
import {
	SEARCH_GRID_PRODUCTS_INITIAL_LIMIT,
	SEARCH_GRID_PRODUCTS_LOAD_MORE_LIMIT,
	SEARCH_PRODUCT_CARDS_KEY,
} from 'Zustand/slices/searchResults';
import { useZStore, useZStoreApi } from 'Zustand/ZustandProvider';

import { sendException } from 'Utils/coralogix/log';
import { isAbortError } from 'Utils/errorUtils';
import { getApiCurrencyParameter } from 'Utils/fetchUtils';
import { getCurrentCurrency, getCurrentLanguageCode } from 'Utils/stateUtils';

import type { TUseSearchParams, TUseSearchReturn } from './types';
import {
	getInitialFilterSelections,
	normalizeContextCityCode,
	pushFilterSelectionsToUrl,
} from './utils';

/**
 * Coordinates the SRP data lifecycle:
 *  - On mount, resolves the right context (city vs worldwide) and fires the
 *    matching orchestrator on the searchResults slice.
 *  - Seeds selected filters from the URL on mount; pushes them back to the URL
 *    (shallow) when the user toggles them; re-fires zone 1 only on filter change.
 *  - Exposes zone-1 load-more.
 *  - Resolves IDs in the slice to full DTOs via the shared entity selectors.
 *
 * Returns the data + controls the V2 containers need; UI rendering is the
 * consumer's job. A zone whose array is empty should be hidden by the caller.
 */
export const useSearch = ({
	query,
	contextCityCode: rawContextCityCode,
}: TUseSearchParams): TUseSearchReturn => {
	const contextCityCode = normalizeContextCityCode(rawContextCityCode);

	const router = useRouter();

	// The ZustandProvider re-creates the whole store on every GSSP navigation
	// (the `initState`/`pageProps.zStore` reference changes — e.g. on a language
	// switch). When that happens `searchMode` is reset to `null`, which the SRP
	// shows as the brand loader. We track the store instance so the bootstrap
	// effect below re-fires and re-populates the fresh store; otherwise the
	// loader is stuck until a hard reload.
	const storeApi = useZStoreApi();

	const language = useSelector(getCurrentLanguageCode);
	const currencyParam = useSelector((state: any) => {
		const currencyCode = getCurrentCurrency(state);
		return getApiCurrencyParameter(state, currencyCode || '');
	});

	const initialSelections = useMemo(
		() => getInitialFilterSelections(router.query),
		// On mount only — subsequent URL writes come from our own setters.
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[],
	);
	const [selectedCityCodes, setSelectedCityCodesState] = useState<string[]>(
		initialSelections.selectedCityCodes,
	);
	const [selectedSubcategoryIds, setSelectedSubcategoryIdsState] = useState<
		(number | string)[]
	>(initialSelections.selectedSubcategoryIds);

	const [hasInitialLoadError, setHasInitialLoadError] = useState(false);

	const loadProductCardsWithCityContext = useZStore(
		s => s.loadProductCardsWithCityContext,
	);
	const loadProductCardsWithWorldwideContext = useZStore(
		s => s.loadProductCardsWithWorldwideContext,
	);
	const loadSearchProductCards = useZStore(s => s.loadSearchProductCards);
	const setSearchProductCards = useZStore(s => s.setSearchProductCards);
	const setSearchProductCardsLoading = useZStore(
		s => s.setSearchProductCardsLoading,
	);
	const resetSearchResults = useZStore(s => s.resetSearchResults);

	const gridFetchControllerRef = useRef<AbortController | null>(null);

	const {
		gridIds,
		carouselIds,
		collectionIdsList,
		filters,
		searchMode,
		gridPagination,
		isLoadingSearchGridProducts,
		isLoadingSearchCarouselProducts,
		isLoadingSearchCollections,
		isLoadingFilters,
		isSearchGridProductsLoaded,
		isSearchCarouselProductsLoaded,
		isSearchCollectionsLoaded,
	} = useZStore(
		state => ({
			gridIds: state.searchProductCards.items,
			carouselIds: state.searchWorldwideProductCards.items,
			collectionIdsList: state.searchCollectionCards.items,
			filters: state.searchProductCardFilters,
			searchMode: state.searchMode,
			gridPagination:
				state.paginationListMetadata.productList[
					SEARCH_PRODUCT_CARDS_KEY
				],
			isLoadingSearchGridProducts: state.searchProductCards.isLoading,
			isLoadingSearchCarouselProducts:
				state.searchWorldwideProductCards.isLoading,
			isLoadingSearchCollections: state.searchCollectionCards.isLoading,
			isLoadingFilters: state.searchProductCardFilters.isLoading,
			isSearchGridProductsLoaded: state.searchProductCards.isLoaded,
			isSearchCarouselProductsLoaded:
				state.searchWorldwideProductCards.isLoaded,
			isSearchCollectionsLoaded: state.searchCollectionCards.isLoaded,
		}),
		shallow,
	);

	const searchGridProducts = useZStore(state =>
		getProductsByIds(state, gridIds),
	);
	const searchCarouselProductsRaw = useZStore(state =>
		getProductsByIds(state, carouselIds),
	);
	const searchCollections = useZStore(state =>
		getCollectionsByIds(state, collectionIdsList),
	);

	const searchCarouselProducts = useMemo(
		() => (searchMode === 'worldwide' ? [] : searchCarouselProductsRaw),
		[searchMode, searchCarouselProductsRaw],
	);

	const availableCityFilters = useMemo(
		() => (contextCityCode && searchMode === 'city' ? [] : filters.cities),
		[contextCityCode, searchMode, filters.cities],
	);
	const availableSubcategoryFilters = filters.subcategories;

	const hasInitialisedRef = useRef(false);

	useEffect(() => {
		const isFirstRun = !hasInitialisedRef.current;
		hasInitialisedRef.current = true;

		if (!isFirstRun) {
			resetSearchResults();
		}

		// Clear any prior failure so a re-run (e.g. GSSP navigation) retries.
		setHasInitialLoadError(false);

		const params = {
			query,
			language,
			currencyParam,
			filterCities: selectedCityCodes,
			filterSubcategoryIds: selectedSubcategoryIds,
		};

		if (contextCityCode) {
			loadProductCardsWithCityContext({
				...params,
				cityCode: contextCityCode,
			}).catch(err => {
				setHasInitialLoadError(true);
				sendException({
					exception: 'useSearch:loadProductCardsWithCityContext',
					methodName: 'useSearch:loadProductCardsWithCityContext',
					metaData: err,
				});
			});
		} else {
			loadProductCardsWithWorldwideContext(params).catch(err => {
				setHasInitialLoadError(true);
				sendException({
					exception: 'useSearch:loadProductCardsWithWorldwideContext',
					methodName:
						'useSearch:loadProductCardsWithWorldwideContext',
					metaData: err,
				});
			});
		}
		// selectedCityCodes / selectedSubcategoryIds are intentionally omitted
		// from this dep array — filter changes have their own effect (below).
		// `storeApi` is included so this re-fires when the Zustand store is
		// re-created on a GSSP navigation (e.g. language switch), repopulating
		// the fresh store instead of leaving the SRP stuck on the brand loader.
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [query, contextCityCode, language, currencyParam, storeApi]);

	const skipFirstFilterEffectRef = useRef(true);

	useEffect(() => {
		if (skipFirstFilterEffectRef.current) {
			skipFirstFilterEffectRef.current = false;
			return;
		}

		pushFilterSelectionsToUrl(router, {
			selectedCityCodes,
			selectedSubcategoryIds,
		});

		gridFetchControllerRef.current?.abort();
		const controller = new AbortController();
		gridFetchControllerRef.current = controller;

		setSearchProductCards([], false);
		setSearchProductCardsLoading(true);

		loadSearchProductCards({
			query,
			language,
			currencyParam,
			city: searchMode === 'city' ? contextCityCode : undefined,
			filterCities: selectedCityCodes,
			filterSubcategoryIds: selectedSubcategoryIds,
			offset: 0,
			limit: SEARCH_GRID_PRODUCTS_INITIAL_LIMIT,
			signal: controller.signal,
		}).catch(err => {
			if (!isAbortError(err)) {
				sendException({
					exception: 'useSearch:filterEffect',
					methodName: 'useSearch:filterEffect',
					metaData: err,
				});
			}
		});
		// `router` and `searchMode` are intentionally omitted — using them triggers extra renders.
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [selectedCityCodes, selectedSubcategoryIds]);

	useEffect(
		() => () => {
			gridFetchControllerRef.current?.abort();
		},
		[],
	);

	const loadMoreSearchGridProducts = useCallback(async () => {
		if (isLoadingSearchGridProducts) return;
		const nextOffset = gridPagination?.nextOffset;
		if (nextOffset == null) return;

		gridFetchControllerRef.current?.abort();
		const controller = new AbortController();
		gridFetchControllerRef.current = controller;

		try {
			await loadSearchProductCards({
				query,
				language,
				currencyParam,
				city: searchMode === 'city' ? contextCityCode : undefined,
				filterCities: selectedCityCodes,
				filterSubcategoryIds: selectedSubcategoryIds,
				offset: nextOffset,
				limit: SEARCH_GRID_PRODUCTS_LOAD_MORE_LIMIT,
				isLoadMore: true,
				signal: controller.signal,
			});
		} catch (err) {
			if (!isAbortError(err)) {
				sendException({
					exception: 'useSearch:loadMoreSearchGridProducts',
					methodName: 'useSearch:loadMoreSearchGridProducts',
					metaData: err,
				});
			}
		}
	}, [
		isLoadingSearchGridProducts,
		gridPagination,
		loadSearchProductCards,
		query,
		language,
		currencyParam,
		searchMode,
		contextCityCode,
		selectedCityCodes,
		selectedSubcategoryIds,
	]);

	const searchGridTotal = gridPagination?.total ?? 0;
	const hasMoreSearchGridProducts =
		gridPagination?.nextOffset != null &&
		searchGridProducts.length < searchGridTotal;

	return {
		searchGridProducts,
		searchGridTotal,
		isLoadingSearchGridProducts,
		isSearchGridProductsLoaded,
		loadMoreSearchGridProducts,
		hasMoreSearchGridProducts,

		searchCarouselProducts,
		isLoadingSearchCarouselProducts,
		isSearchCarouselProductsLoaded,

		searchCollections,
		isLoadingSearchCollections,
		isSearchCollectionsLoaded,

		availableCityFilters,
		availableSubcategoryFilters,
		selectedCityCodes,
		selectedSubcategoryIds,
		setSelectedCityCodes: setSelectedCityCodesState,
		setSelectedSubcategoryIds: setSelectedSubcategoryIdsState,
		isLoadingFilters,

		searchMode,
		hasError: hasInitialLoadError,
	};
};

export default useSearch;
