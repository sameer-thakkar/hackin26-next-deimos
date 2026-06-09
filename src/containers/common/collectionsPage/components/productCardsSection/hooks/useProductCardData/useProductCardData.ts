import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import type { TProduct } from 'Zustand/entityTypes/product';
import { shallow } from 'zustand/shallow';
import { getCollectionById } from 'Zustand/slices/collection';
import { generateProductListKey } from 'Zustand/slices/productList/utils';
import type { TStoreState } from 'Zustand/type';
import { useZStore } from 'Zustand/ZustandProvider';

import { PRODUCT_CARDS_FETCH_LIMIT } from 'Containers/common/collectionsPage/components/productCardsSection/constants';
import { SUB_CATEGORY_ID_DAY_TRIPS } from 'Containers/common/collectionsPage/constants';

import { useAppSelector } from 'Hooks/useAppSelector';
import { useFetchQuery } from 'Hooks/useFetchQuery';
import { useProductAvailabilityFilter } from 'Hooks/useProductAvailabilityFilter';
import { getApiCurrencyParameter } from 'Utils/fetchUtils';
import PlatformUtils from 'Utils/platformUtils';
import {
	getCurrenciesMap,
	getCurrentCurrency,
	getCurrentLanguageCode,
	isBot,
} from 'Utils/stateUtils';

import { SORT_MODE_KEY } from 'Constants/constants';

import type { UseProductCardDataProps } from './types';

/**
 * Combined hook for all product card data needs including Redux selectors,
 * product fetching, filtering, and loading states
 */
export const useProductCardData = ({
	collectionId,
	availabilityFilter,
	highlightedProductId,
	onAvailableFiltersChange,
}: UseProductCardDataProps) => {
	// Redux selectors - combined to reduce subscription overhead
	const currenciesMap = useAppSelector(getCurrenciesMap);
	const lang = useAppSelector(getCurrentLanguageCode);
	const currencyParam = useAppSelector(state => {
		const currency = getCurrentCurrency(state);
		return getApiCurrencyParameter(state, currency?.code || '');
	});
	const isMobile = !PlatformUtils.isDesktop();

	const isBotDetected = useAppSelector(isBot);

	// Filter change loading state
	const [isFilterChanging, setIsFilterChanging] = useState(false);
	const filterChangeTimeoutRef = useRef<NodeJS.Timeout | null>(null);
	const hasUserInteractedRef = useRef(false);

	// Get router for query parameters
	const router = useRouter();

	// Get collection info to determine if it's a day trip
	const collection = useZStore(state =>
		getCollectionById(state, collectionId),
	);

	const loadProductsByCollectionId = useZStore(
		state => state.loadProductsByCollectionId,
	);

	// Check if this is a day trip collection
	const isDayTripCollection =
		collection?.subcategory?.id === Number(SUB_CATEGORY_ID_DAY_TRIPS);

	// Get secondaryCityCode from URL query parameters for day trips
	// Only use it if it's defined and non-empty
	const secondaryCityCode =
		isDayTripCollection && router.query?.city
			? (router.query.city as string)
			: undefined;

	const productListKey = useMemo(
		() =>
			generateProductListKey({
				identifier: collectionId,
				sortType: SORT_MODE_KEY.POPULARITY,
				secondaryCityCode,
			}),
		[collectionId, secondaryCityCode],
	);

	const { productList, dataLoaded } = useZStore(state => ({
		productList: state.productList[productListKey] || [],
		dataLoaded: state.productListDataLoaded[productListKey] ?? false,
	}));

	const productIds = useMemo(
		() => productList.map(id => Number(id)),
		[productList],
	);

	// Availability filtering
	const {
		filteredProductIds,
		availableFilters,
		isLoading: isLoadingAvailability,
	} = useProductAvailabilityFilter(
		productIds,
		availabilityFilter,
		isMobile && !isBotDetected,
	);

	useEffect(() => {
		// Skip initial mount - don't set hasUserInteracted or trigger loading
		if (!hasUserInteractedRef.current) {
			return;
		}

		if (!isMobile) return;

		// Set loading state immediately to prevent flash of content
		setIsFilterChanging(true);

		if (filterChangeTimeoutRef.current) {
			clearTimeout(filterChangeTimeoutRef.current);
		}

		filterChangeTimeoutRef.current = setTimeout(() => {
			setIsFilterChanging(false);
		}, 500);

		return () => {
			if (filterChangeTimeoutRef.current) {
				clearTimeout(filterChangeTimeoutRef.current);
			}
		};
	}, [availabilityFilter, isMobile]);

	// Separate effect to mark user interaction when filter changes
	useEffect(() => {
		if (hasUserInteractedRef.current) return;

		// Mark as interacted on any change after mount
		const timer = setTimeout(() => {
			hasUserInteractedRef.current = true;
		}, 0);

		return () => clearTimeout(timer);
	}, [availabilityFilter]);

	// Notify parent when available filters change
	useEffect(() => {
		if (onAvailableFiltersChange && !isLoadingAvailability) {
			onAvailableFiltersChange(availableFilters);
		}
	}, [availableFilters, isLoadingAvailability, onAvailableFiltersChange]);

	const filteredProductList = useMemo(
		() => filteredProductIds.map(id => String(id)),
		[filteredProductIds],
	);

	// Apply highlighting: move highlighted product to front
	const finalProductList = useMemo(() => {
		const highlightedId = String(highlightedProductId);
		if (
			!highlightedProductId ||
			!filteredProductList.includes(highlightedId)
		) {
			return filteredProductList;
		}

		const remainingProducts = filteredProductList.filter(
			id => String(id) !== highlightedId,
		);
		return [highlightedId, ...remainingProducts];
	}, [filteredProductList, highlightedProductId]);

	const productObjectsSelector = useCallback(
		(state: TStoreState) =>
			finalProductList
				.map(id => state.products[id])
				.filter((product): product is TProduct => !!product),
		[finalProductList],
	);

	const productObjects = useZStore(productObjectsSelector, shallow);

	const productListExists = finalProductList.length > 0;
	const shouldFetch = !productListExists && !dataLoaded;

	// Fetch products
	const { loading, error } = useFetchQuery(
		[collectionId, lang, currencyParam, secondaryCityCode ?? ''],
		() =>
			loadProductsByCollectionId({
				key: productListKey,
				lang,
				currencyParam,
				collectionId,
				sortType: SORT_MODE_KEY.POPULARITY,
				limit: PRODUCT_CARDS_FETCH_LIMIT,
				secondaryCityCode,
			}),
		{ enabled: shouldFetch },
	);

	const isLoading =
		(loading && shouldFetch) ||
		(hasUserInteractedRef.current && isFilterChanging);

	return {
		// Redux selectors
		currenciesMap,
		lang,
		currencyParam,
		isBotDetected,
		// Product data
		productObjects,
		isLoading,
		dataLoaded,
		error,
		availableFilters,
	};
};
