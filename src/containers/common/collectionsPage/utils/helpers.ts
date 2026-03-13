import type { TCollection } from 'Zustand/entityTypes/collection';
import { getCollectionById } from 'Zustand/slices/collection';
import {
	generateProductListKey,
	getProductsByListKey,
} from 'Zustand/slices/productList';
import type { TStoreState } from 'Zustand/type';

import type { TProductCard } from '@headout/espeon/types';

import { getCityUrlAsPath, getGlobalPageUrlAsPath } from 'Utils/cityUtils';
import { getCollectionUrlAsPath } from 'Utils/collectionsUtils';
import { saveEntitiesToLocalStorage } from 'Utils/localStorageUtils';
import { addQueryParamsToUrl } from 'Utils/urlUtils';

import { SORT_MODE_KEY } from 'Constants/constants';
import { strings } from 'Constants/strings';

import type {
	RedirectInfo,
	TBreadcrumbsParams,
	TBreadcrumbsResult,
	TGetRedirectUrlOptions,
	TRecentlyViewedCollection,
} from './types';

/**
 * Generates breadcrumbs for a collection page using Zustand data
 * @param params - Collection, city data, language, and optional parent collections
 * @returns Object with linkTexts and linkUrls arrays
 */
export const getBreadcrumbsForCollection = ({
	collection,
	cityDisplayName,
	cityUrlSlugs,
	lang,
	parentCollections = [],
}: TBreadcrumbsParams): TBreadcrumbsResult => {
	const { displayName: collectionDisplayName } = collection;

	// Start with home and city breadcrumbs
	let linkTexts = [
		strings.BREADCRUMB_HOME,
		strings.formatString(strings.THINGS_TO_DO_IN_CITY, cityDisplayName),
	];

	let linkUrls = [
		getGlobalPageUrlAsPath({ lang }),
		getCityUrlAsPath({ lang, urlSlugs: cityUrlSlugs }),
	];

	// Add parent collections if they exist
	if (parentCollections.length > 0) {
		linkTexts = linkTexts.concat(
			parentCollections.map(parent => parent.displayName),
		);
		linkUrls = linkUrls.concat(
			parentCollections.map(parent =>
				parent.active
					? getCollectionUrlAsPath({
							urlSlugs: parent.urlSlugs,
							lang,
					  })
					: '',
			),
		);
	}

	// Add current collection (no URL for current page)
	linkTexts.push(collectionDisplayName);
	linkUrls.push('');

	return { linkTexts, linkUrls };
};

export const canShowRatingsLabelInProductsCard = (
	productCards: TProductCard[],
): boolean => {
	return productCards.some(productCard => productCard.ratings.count > 10);
};

export const getRedirectUrlForCollection = (
	redirectInfo?: RedirectInfo | null,
	options?: TGetRedirectUrlOptions,
): string => {
	if (!redirectInfo) return '';
	const { targetPage, targetId, cityId } = redirectInfo;
	const lang = options?.lang;
	const restQueryParams = options?.queryParams ?? {};

	const prefix = lang ? `/${lang}/` : '/';
	let path = '';

	switch (targetPage) {
		case 'Category':
			if (!cityId) return '';
			path = `${prefix}-ca-${targetId}~${cityId}/`;
			break;
		case 'SubCategory':
			if (!cityId) return '';
			path = `${prefix}-sc-${targetId}~${cityId}/`;
			break;
		case 'Collection':
			path = `${prefix}-c-${targetId}/`;
			break;
		default:
			return '';
	}

	return addQueryParamsToUrl(path, restQueryParams);
};

/**
 * Get collection images from Zustand store
 * @param state Zustand store state
 * @param collectionId Collection ID
 * @returns Object with hero and card image URLs
 */
export const getCollectionImages = (
	state: TStoreState,
	collectionId: string | number,
): { heroImageUrl: string; cardImageUrl: string } => {
	const collection = getCollectionById(state, collectionId);
	if (!collection?.medias) {
		return { heroImageUrl: '', cardImageUrl: '' };
	}

	const imageMedia = collection.medias.find(m => m.type === 'IMAGE');
	const imageUrl = imageMedia?.url || '';

	return {
		heroImageUrl: imageUrl,
		cardImageUrl: imageUrl,
	};
};

/**
 * Get product counts for collection analytics
 * Uses product list data from Zustand to calculate analytics metrics
 * @param state Zustand store state
 * @param collectionId Collection ID
 * @param sortType Sort type for product list
 * @returns Object with product counts for analytics
 */
export const getCollectionProductCounts = (
	state: TStoreState,
	collectionId: string | number,
	sortType: string = SORT_MODE_KEY.POPULARITY,
): {
	totalProducts: number;
	headoutPicksProducts: number;
} => {
	const productListKey = generateProductListKey({
		identifier: String(collectionId),
		sortType,
	});
	const products = getProductsByListKey(state, productListKey);

	// Filter headout picks products (products with bestDiscount or featured flag)
	// This is a simplified heuristic - adjust based on actual business logic
	const headoutPicksProducts = products.filter(
		p => p.listingPrice?.bestDiscount && p.listingPrice.bestDiscount > 0,
	);

	return {
		totalProducts: products.length,
		headoutPicksProducts: headoutPicksProducts.length,
	};
};

/**
 * Save recently viewed collection to localStorage
 * Extracts collection metadata and saves it for the recently viewed section
 */
export const saveRecentlyViewedCollection = (params: {
	collection: TCollection | undefined;
	lang: string;
	currentCity: {
		cityCode: string;
		displayName: string;
		country?: { displayName?: string };
		urlSlugs?: Record<string, string>;
	};
	storageKey?: string;
}): void => {
	const { collection, lang, currentCity, storageKey } = params;

	if (!collection) return;

	const { id, displayName, seoInfo, medias } = collection;
	const langCode = lang.toUpperCase();
	const urlSlug =
		seoInfo?.urlSlugs?.find(u => u.language === langCode)?.slug || '';

	const imageMedia = medias?.find(m => m.type === 'IMAGE');
	const imageUrl = imageMedia?.url || '';

	const {
		cityCode,
		displayName: cityDisplayName,
		country,
		urlSlugs,
	} = currentCity;

	const recentlyViewedCollectionObj: TRecentlyViewedCollection = {
		id,
		pageAsPath: urlSlug,
		displayName,
		cityCode,
		searchType: 'collections',
		entityType: 'collections',
		imageUrl,
		cityDisplayName,
		countryDisplayName: country?.displayName,
		cityPagePath: urlSlugs?.[lang ? lang.toUpperCase() : 'EN'],
	};

	saveEntitiesToLocalStorage({
		key: storageKey || 'recentlyViewedEntities',
		value: recentlyViewedCollectionObj,
	});
};
