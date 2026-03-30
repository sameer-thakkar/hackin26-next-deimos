import { useCallback, useMemo, useRef, useState } from 'react';
import type { TSectionMetadata } from 'Services/collections/fetchCollectionSectionsMetadata';
import { getProductsByListKey } from 'Zustand/slices/productList/utils';
import { useZStore } from 'Zustand/ZustandProvider';

import { useFetchQuery } from 'Hooks/useFetchQuery';

import type { TUseSectionProductsOptions } from './types';
import { getProductListKey } from './utils';

/**
 * Hook for fetching and managing paginated product data for a section.
 *
 * Features:
 * - Automatic initial fetch if no data exists
 * - Separate `loadMore` (with loading state) and `prefetch` (silent) functions
 * - Prefetch threshold calculation via `shouldPrefetch`
 * - Deduplication of concurrent prefetch requests
 *
 * @example
 * ```tsx
 * const { productList, isLoading, prefetch, shouldPrefetch } = useSectionProducts(
 *   sectionMetadata,
 *   collectionId,
 *   { pageSize: 12, prefetchThreshold: 6 }
 * );
 * ```
 */
export const useSectionProducts = (
	sectionMetadata: TSectionMetadata,
	collectionId: string,
	options: TUseSectionProductsOptions = {},
) => {
	const { pageSize = 12, prefetchThreshold, onFetchComplete } = options;

	const [isLoadingMore, setIsLoadingMore] = useState(false);
	const hasInitialFetch = useRef(false);
	const isPrefetchingRef = useRef(false);
	const paginationErrorRef = useRef(false);
	const prevEndpointRef = useRef<string | undefined>(undefined);

	const { endpoint } = sectionMetadata;

	// Reset fetch state when endpoint changes (e.g. language/currency change),
	// so we re-fetch even if the component instance stayed mounted.
	if (endpoint !== prevEndpointRef.current) {
		hasInitialFetch.current = false;
		isPrefetchingRef.current = false;
		paginationErrorRef.current = false;
		prevEndpointRef.current = endpoint;
	}

	const productListKey = useMemo(
		() => getProductListKey(sectionMetadata, collectionId),
		[sectionMetadata, collectionId],
	);

	const productList = useZStore(state =>
		getProductsByListKey(state, productListKey),
	);

	const paginationMetadata = useZStore(
		state => state.paginationListMetadata.productList[productListKey],
	);

	const loadProductsByEndpoint = useZStore(
		state => state.loadProductsByEndpoint,
	);

	const dataLoaded = useZStore(
		state => !!state.productListDataLoaded[productListKey],
	);

	const hasMore = !!paginationMetadata?.nextOffset;
	const total = paginationMetadata?.total ?? 0;

	const shouldFetch =
		!hasInitialFetch.current &&
		productList.length === 0 &&
		!!endpoint &&
		!!productListKey;

	const { loading: initialLoading, error } = useFetchQuery(
		[endpoint, pageSize, collectionId, productListKey],
		async () => {
			if (!productListKey) return;

			hasInitialFetch.current = true;

			return loadProductsByEndpoint({
				key: productListKey,
				endpoint: endpoint!,
				limit: pageSize,
				offset: 0,
			});
		},
		{ enabled: shouldFetch },
	);

	const fetchMore = useCallback(async () => {
		if (
			!endpoint ||
			!paginationMetadata?.nextOffset ||
			!productListKey ||
			paginationErrorRef.current
		) {
			return;
		}

		const previousLength = productList.length;

		try {
			await loadProductsByEndpoint({
				key: productListKey,
				endpoint,
				limit: pageSize,
				offset: paginationMetadata.nextOffset,
			});

			onFetchComplete?.(previousLength);
		} catch {
			paginationErrorRef.current = true;
		}
	}, [
		endpoint,
		paginationMetadata,
		productListKey,
		loadProductsByEndpoint,
		pageSize,
		productList.length,
		onFetchComplete,
	]);

	/** Load more with loading state indicator (for explicit user actions) */
	const loadMore = useCallback(async () => {
		if (!hasMore) return;

		setIsLoadingMore(true);
		try {
			await fetchMore();
		} finally {
			setIsLoadingMore(false);
		}
	}, [hasMore, fetchMore]);

	/** Silent background fetch (for prefetching) */
	const prefetch = useCallback(async () => {
		if (isPrefetchingRef.current || !hasMore) return;

		isPrefetchingRef.current = true;
		try {
			await fetchMore();
		} finally {
			isPrefetchingRef.current = false;
		}
	}, [hasMore, fetchMore]);

	/** Check if prefetch should be triggered based on current scroll position */
	const shouldPrefetch = useCallback(
		(currentIndex: number, itemsToShow: number): boolean => {
			if (!hasMore || isPrefetchingRef.current) return false;

			const lastVisibleIndex = currentIndex + itemsToShow - 1;
			const remainingItems = productList.length - lastVisibleIndex - 1;
			const threshold = prefetchThreshold ?? pageSize / 2;

			return remainingItems <= threshold;
		},
		[hasMore, productList.length, prefetchThreshold, pageSize],
	);

	const isInitialLoading = hasInitialFetch.current && !dataLoaded;
	const isLoading = initialLoading || isInitialLoading || isLoadingMore;
	const hasError = !!error && !isLoading && productList.length === 0;
	const isEmpty =
		!isLoading && !hasError && dataLoaded && productList.length === 0;

	return {
		productList,
		total,
		hasMore,
		loadMore,
		prefetch,
		shouldPrefetch,
		isLoading,
		isInitialLoading,
		isLoadingMore,
		hasError,
		isEmpty,
	};
};
