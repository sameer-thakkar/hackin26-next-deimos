import { useCallback, useRef } from 'react';

import type { TUseTopShowsProps } from 'Containers/common/entertainmentCollectionPage/components/topShows/types';
import { useSectionProducts } from 'Containers/common/entertainmentCollectionPage/hooks/useSectionProducts';

import { getPlatformConfig } from './utils';

/**
 * Specialized hook for TopShows section.
 *
 * Extends `useSectionProducts` with:
 * - Mobile/desktop specific page sizes
 * - Scroll-to functionality after fetching more products
 * - Bot mode support for SSR pagination
 *
 * @example
 * ```tsx
 * const {
 *   productCardsData,
 *   isFetching,
 *   fetchMoreProducts,
 *   canFetchMore,
 *   scrollToProductId,
 * } = useTopShows({ collectionId, sectionMetadata, isMobile });
 * ```
 */
export const useTopShows = ({
	collectionId,
	sectionMetadata,
	isMobile = false,
	isBot = false,
}: TUseTopShowsProps) => {
	const { defaultLimit, cardsToFetch } = getPlatformConfig(isMobile);

	const lastFetchedProductCardIndex = useRef<number>(0);
	const enableScrollToRef = useRef(false);

	const handleFetchComplete = useCallback((previousLength: number) => {
		lastFetchedProductCardIndex.current = previousLength - 1;
		enableScrollToRef.current = true;
	}, []);

	const {
		productList: productCardsData,
		total,
		hasMore: canFetchMore,
		loadMore,
		isLoading: isFetching,
	} = useSectionProducts(sectionMetadata, collectionId, {
		pageSize: cardsToFetch,
		onFetchComplete: handleFetchComplete,
	});

	const remainingProductsCount = total - productCardsData.length;

	const getProductIDToScrollTo = useCallback(() => {
		const index = Math.min(
			lastFetchedProductCardIndex.current + 1,
			productCardsData.length - 1,
		);
		return productCardsData[index]?.id;
	}, [productCardsData]);

	const getNextLimit = useCallback(() => cardsToFetch, [cardsToFetch]);

	const getNextOffset = useCallback(() => {
		return productCardsData.length;
	}, [productCardsData.length]);

	return {
		productCardsData,
		total,
		remainingProductsCount,
		canFetchMore,
		fetchMoreProducts: loadMore,
		isFetching,
		scrollToProductId: getProductIDToScrollTo(),
		enableScrollTo: enableScrollToRef.current,
		limit: isBot ? getNextLimit() : defaultLimit,
		offset: isBot ? getNextOffset() : 0,
	};
};
