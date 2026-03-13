import { getCollectionById } from 'Zustand/slices/collection';
import type { TStoreState } from 'Zustand/type';

import { trackPageView } from 'Utils/analytics';

import { ECollectionType } from 'ReduxTypes/collection';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { COLLECTION_TYPE, PAGE_TYPE } from 'Constants/constants';

import type { TCollectionPageViewParams } from './types';

/**
 * Get collection metadata from Zustand store for recently viewed tracking
 * @param state Zustand store state
 * @param collectionId Collection ID
 * @param lang Current language
 * @returns Object with display name and URL slug
 */
export const getCollectionMetadataForTracking = (
	state: TStoreState,
	collectionId: string | number,
	lang: string,
): { displayName: string; urlSlug: string } | null => {
	const collection = getCollectionById(state, collectionId);
	if (!collection) return null;

	const { displayName, seoInfo } = collection;
	const langCode = lang.toUpperCase();
	const urlSlug =
		seoInfo?.urlSlugs?.find(u => u.language === langCode)?.slug || '';

	return {
		displayName,
		urlSlug,
	};
};

/**
 * Track collection page view with analytics
 * Builds and sends analytics payload for collection page views including:
 * - Collection type and ranking
 * - Number of experiences shown
 * - Country code and cluster ID
 *
 * @param params - Parameters for tracking page view
 */
export const trackCollectionPageView = (
	params: TCollectionPageViewParams,
): void => {
	const {
		collectionId,
		collectionType,
		collectionRank,
		query,
		countryCode,
		productCards,
	} = params;

	// Determine if collection is ranked in city
	const isRankedInCity =
		collectionType === ECollectionType.POI &&
		collectionRank !== undefined &&
		collectionRank > 0;

	// Get product counts
	const totalProducts = productCards.length;

	// Build analytics payload
	const pageViewedDataPayload = {
		[ANALYTICS_PROPERTIES.LAYOUT_TYPE]: COLLECTION_TYPE.POI,
		...(isRankedInCity &&
			collectionRank !== undefined && {
				'Ranked In City': collectionRank + 1,
			}),
		...(query?.clusterId !== null &&
			query?.clusterId !== undefined && {
				'Cluster ID': query.clusterId,
			}),
		...(countryCode && {
			[ANALYTICS_PROPERTIES.COUNTRY_CODE]: countryCode,
		}),
		...(totalProducts > 0 && {
			[ANALYTICS_PROPERTIES.EXPERIENCES_SHOWN]: totalProducts,
		}),
	};

	// Track page view
	trackPageView({
		pageType: PAGE_TYPE.COLLECTION,
		...pageViewedDataPayload,
	});
};
