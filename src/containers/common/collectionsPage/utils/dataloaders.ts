import type { TSectionMetadata } from 'Services/collections/fetchCollectionSectionsMetadata';
import type { TMediaResourceType } from 'Zustand/entityTypes/product';
import { getCollectionById } from 'Zustand/slices/collection';
import { getSectionsMetadataByCollectionId } from 'Zustand/slices/collectionSectionsMetadata/utils';
import {
	generateProductListKey,
	getProductListKeyFromSectionMetadata,
	getProductsByListKey,
} from 'Zustand/slices/productList';
import type { TStoreState } from 'Zustand/type';

import type { TLanguages } from '@headout/espeon/constants/localisation';
import type { TProductCard } from '@headout/espeon/types';

import {
	COLLECTIONS_PAGE_BLOGS_LIMIT,
	COLLECTIONS_PAGE_NEARBY_DESTINATIONS_LIMIT,
	COLLECTIONS_PAGE_REVIEWS_LIMIT,
	COLLECTIONS_PAGE_SIMILAR_COLLECTIONS_LIMIT,
	COLLECTIONS_PAGE_TOP_COLLECTIONS_LIMIT,
	ENTERTAINMENT_COLLECTION_CHILD_COLLECTION_SECTION_DEFAULT_LIMIT,
	ENTERTAINMENT_COLLECTION_FIRST_FOLD_CHILD_SECTIONS_COUNT,
	SUB_CATEGORY_ID_DAY_TRIPS,
	UNSUPPORTED_COLLECTION_LFC_LANGUAGES,
} from 'Containers/common/collectionsPage/constants';
import {
	ENTERTAINMENT_COLLECTION_PAGE_TOP_SHOWS_DEFAULT_LIMIT,
	ENTERTAINMENT_COLLECTION_TOP_SHOWS_SECTION_NAME,
	getTopShowsEndpoint,
} from 'Containers/common/entertainmentCollectionPage/constants';

import { isValidUTM } from 'Utils/collectionsUtils';
import { isExternalWhitelabel } from 'Utils/hostUtils';
import { getPayloadLongFormContent } from 'Utils/payloadUtils';
import { getHost } from 'Utils/stateUtils';

import {
	COLLECTION_PAGE_PRODUCT_CARD_COUNT,
	SORT_MODE_KEY,
} from 'Constants/constants';

import { canShowRatingsLabelInProductsCard } from './helpers';
import type {
	TGetDayTripCollectionsPageDataOptions,
	TGetEntertainmentCollectionsPageDataOptions,
	TGetPOICollectionsPageDataOptions,
} from './types';

export const getPOICollectionsPageData = async (
	collectionId: string,
	options: TGetPOICollectionsPageDataOptions,
) => {
	const {
		cityCode,
		lang,
		currency,
		currencyParam,
		isBot,
		loaders,
		getState,
		query,
		req,
		res,
		isSecondaryCity,
		bypassCache = '',
	} = options;

	const {
		loadCollection,
		loadProductsByCollectionId,
		loadTopCollectionsByCity,
		loadNearByCitiesByCity,
		loadReviewsByCollection,
		loadSimilarCollectionsByCollectionId,
		loadPoisByCollectionId,
		loadProductById,
		loadCollectionRankingsByCity,
		setCollectionProductCardsRatingsLabelVisibility,
		loadBlogsByCollection,
		loadCategoriesByCity,
		changeCity,
	} = loaders;

	// SSR Calls for below the fold content for Bots
	const getBotOnlyPromisesList = () => {
		return [
			loadCategoriesByCity(cityCode, lang),
			loadTopCollectionsByCity({
				cityCode,
				language: lang,
				currency,
				limit: COLLECTIONS_PAGE_TOP_COLLECTIONS_LIMIT,
			}),
			loadNearByCitiesByCity({
				cityCode,
			}),
			loadReviewsByCollection({
				collectionId,
				language: lang,
				secondaryCity: isSecondaryCity ? cityCode : undefined,
				limit: COLLECTIONS_PAGE_REVIEWS_LIMIT,
			}),
			loadSimilarCollectionsByCollectionId({
				collectionId,
				language: lang,
				currency,
				limit: COLLECTIONS_PAGE_SIMILAR_COLLECTIONS_LIMIT,
			}),
			loadPoisByCollectionId({
				collectionId,
				language: lang,
				content: true,
				location: true,
				operatingSchedules: true,
			}),
			loadBlogsByCollection({
				collectionId,
				language: lang,
				limit: COLLECTIONS_PAGE_BLOGS_LIMIT,
			}),
		];
	};

	const isServer = !!req;
	const shouldFetchPayloadLongFormContent =
		isServer &&
		isBot &&
		!UNSUPPORTED_COLLECTION_LFC_LANGUAGES.includes(lang) &&
		!isExternalWhitelabel({ host: getHost(getState()) });

	const payloadLongFormContentPromise = shouldFetchPayloadLongFormContent
		? getPayloadLongFormContent({
				uid: `c-${collectionId}`,
				lang: lang as TLanguages,
				draft: !!bypassCache,
		  }).catch(() => ({} as Record<string, any>))
		: Promise.resolve({} as Record<string, any>);

	const pagePromisesList = [
		loadCollection({ collectionId, cityCode, language: lang, currency }),
		loadProductsByCollectionId({
			collectionId,
			limit: COLLECTION_PAGE_PRODUCT_CARD_COUNT,
			lang,
			currencyParam,
		}),
		loadCollectionRankingsByCity(cityCode),
		changeCity({ cityCode, language: lang, context: { res } }),
		...(isBot ? getBotOnlyPromisesList() : []),
	];

	const { product_id, utm_source, utm_medium } = query;

	if (isValidUTM(product_id, utm_source, utm_medium)) {
		pagePromisesList.push(
			loadProductById({
				tourGroupId: product_id,
				language: lang,
				currency,
			}),
		);
	}

	const [, serverPayloadLongFormContentResult] = await Promise.allSettled([
		Promise.allSettled(pagePromisesList),
		payloadLongFormContentPromise,
	]);
	const serverPayloadLongFormContent =
		serverPayloadLongFormContentResult.status === 'fulfilled'
			? serverPayloadLongFormContentResult.value
			: {};

	// Extract collection data using Zustand utils
	const collectionInfo = getCollectionById(getState(), collectionId);
	const { content, seoInfo } = collectionInfo ?? {};
	const { title, subtext } = content ?? {};
	const { noIndex: collectionNoIndexTag, metaDescription } = seoInfo ?? {};

	const productListKey = generateProductListKey({
		identifier: collectionId,
		sortType: SORT_MODE_KEY.POPULARITY,
	});

	const productCards = getProductsByListKey(
		getState(),
		productListKey,
	) as TProductCard[];

	const showRatingsLabelsInCollectionProductCards =
		canShowRatingsLabelInProductsCard(productCards);

	setCollectionProductCardsRatingsLabelVisibility({
		collectionId,
		showLabel: showRatingsLabelsInCollectionProductCards,
	});

	return {
		serverPayloadLongFormContent,
		collectionPageData: {
			title,
			subtext,
			metaDescription,
			collectionNoIndexTag,
			productCards,
		},
	};
};

export const getEntertainmentCollectionsPageData = async (
	collectionId: string,
	options: TGetEntertainmentCollectionsPageDataOptions,
) => {
	const {
		cityCode,
		lang,
		currency,
		isBot,
		loaders,
		getState,
		req,
		res,
		bypassCache = '',
		isMobile,
	} = options;

	const {
		loadCollection,
		loadTopCollectionsByCity,
		loadNearByCitiesByCity,
		loadReviewsByCollection,
		loadSimilarCollectionsByCollectionId,
		loadCollectionSectionsMetadata,
		loadCollectionRankingsByCity,
		setCollectionProductCardsRatingsLabelVisibility,
		loadBlogsByCollection,
		loadProductsByEndpoint,
		loadCategoriesByCity,
		changeCity,
	} = loaders;

	// SSR Calls for below the fold content for Bots
	const getBotOnlyPromisesList = () => [
		loadCategoriesByCity(cityCode, lang),
		loadReviewsByCollection({
			collectionId,
			language: lang,
			limit: COLLECTIONS_PAGE_REVIEWS_LIMIT,
		}),
		loadTopCollectionsByCity({
			cityCode,
			language: lang,
			currency,
			limit: COLLECTIONS_PAGE_TOP_COLLECTIONS_LIMIT,
		}),
		loadNearByCitiesByCity({
			cityCode,
		}),
		loadSimilarCollectionsByCollectionId({
			collectionId,
			language: lang,
			currency,
			limit: COLLECTIONS_PAGE_SIMILAR_COLLECTIONS_LIMIT,
		}),
		loadBlogsByCollection({
			collectionId,
			language: lang,
			limit: COLLECTIONS_PAGE_BLOGS_LIMIT,
		}),
	];

	const isServer = !!req;
	const shouldFetchPayloadLongFormContent =
		isServer &&
		isBot &&
		!UNSUPPORTED_COLLECTION_LFC_LANGUAGES.includes(lang) &&
		!isExternalWhitelabel({ host: getHost(getState()) });

	const payloadLongFormContentPromise = shouldFetchPayloadLongFormContent
		? getPayloadLongFormContent({
				uid: `c-${collectionId}`,
				lang: lang as TLanguages,
				draft: !!bypassCache,
		  }).catch(() => ({} as Record<string, any>))
		: Promise.resolve({} as Record<string, any>);

	// Prefetch TOP_SHOWS product cards in parallel with sections metadata,
	// eliminating the serial waterfall (sections metadata → top shows fetch).
	const topShowsKey = generateProductListKey({
		identifier: collectionId,
		sortType: SORT_MODE_KEY.POPULARITY,
		entityType: 'COLLECTION',
	});
	const topShowsLimit =
		ENTERTAINMENT_COLLECTION_PAGE_TOP_SHOWS_DEFAULT_LIMIT[
			isMobile ? 'mweb' : 'dweb'
		];

	const pagePromisesList = [
		loadCollection({ collectionId, cityCode, language: lang, currency }),
		loadCollectionSectionsMetadata({
			collectionId,
			language: lang,
			currency,
		}),
		loadCollectionRankingsByCity(cityCode),
		changeCity({ cityCode, language: lang, context: { res } }),
		loadProductsByEndpoint({
			key: topShowsKey,
			endpoint: getTopShowsEndpoint(collectionId),
			limit: topShowsLimit,
			offset: 0,
			currency,
			lang,
		}),
		...(isBot ? getBotOnlyPromisesList() : []),
	];

	const [, serverPayloadLongFormContentResult] = await Promise.allSettled([
		Promise.allSettled(pagePromisesList),
		payloadLongFormContentPromise,
	]);
	const serverPayloadLongFormContent =
		serverPayloadLongFormContentResult.status === 'fulfilled'
			? serverPayloadLongFormContentResult.value
			: {};

	// Extract collection data using Zustand utils
	const collectionInfo = getCollectionById(getState(), collectionId);
	const { content, seoInfo } = collectionInfo ?? {};
	const { title, subtext } = content ?? {};
	const { noIndex: collectionNoIndexTag, metaDescription } = seoInfo ?? {};

	const productListKey = generateProductListKey({
		identifier: collectionId,
		sortType: SORT_MODE_KEY.POPULARITY,
	});

	const productCards = getProductsByListKey(
		getState(),
		productListKey,
	) as TProductCard[];

	const showRatingsLabelsInCollectionProductCards =
		canShowRatingsLabelInProductsCard(productCards);

	setCollectionProductCardsRatingsLabelVisibility({
		collectionId,
		showLabel: showRatingsLabelsInCollectionProductCards,
	});

	const sectionsMetadata = getSectionsMetadataByCollectionId(
		getState(),
		collectionId,
	);

	const sectionsLimit = isBot
		? sectionsMetadata.length
		: ENTERTAINMENT_COLLECTION_FIRST_FOLD_CHILD_SECTIONS_COUNT;

	const sectionDataPromises =
		sectionsMetadata
			?.slice(0, sectionsLimit)
			?.filter(
				sectionMetadata =>
					sectionMetadata.name !==
					ENTERTAINMENT_COLLECTION_TOP_SHOWS_SECTION_NAME,
			)
			?.map(sectionMetadata =>
				getCollectionSectionProductDataLoaders({
					sectionMetadata,
					collectionId,
					options: {
						lang,
						currency,
						sortType: SORT_MODE_KEY.POPULARITY,
						limit: ENTERTAINMENT_COLLECTION_CHILD_COLLECTION_SECTION_DEFAULT_LIMIT,
						offset: 0,
						mediaResourceType: 'MB_EXPERIENCE',
					},
					loadProductsByEndpoint,
				}),
			) ?? [];

	if (sectionDataPromises.length > 0) {
		await Promise.allSettled(sectionDataPromises);
	}

	return {
		serverPayloadLongFormContent,
		collectionPageData: {
			title,
			subtext,
			metaDescription,
			collectionNoIndexTag,
			productCards,
		},
	};
};

export const getDayTripCollectionsPageData = async (
	collectionId: string,
	options: TGetDayTripCollectionsPageDataOptions,
) => {
	const {
		collectionPrimaryCityCode,
		secondaryCityCode,
		lang,
		currency,
		currencyParam,
		isBot,
		loaders,
		getState,
		query,
		req,
		res,
		limit,
		bypassCache = '',
	} = options;

	const cityCode = secondaryCityCode || collectionPrimaryCityCode;
	const {
		loadCollection,
		loadProductsByCollectionId,
		loadTopCollectionsByCity,
		loadNearByCitiesByCity,
		loadReviewsByCollection,
		loadSimilarCollectionsByCollectionId,
		loadProductById,
		loadNearbyDestinationsByCityAndSubcategory,
		loadPoisByCollectionId,
		setCollectionProductCardsRatingsLabelVisibility,
		loadCollectionRankingsByCity,
		loadBlogsByCollection,
		loadCategoriesByCity,
		changeCity,
	} = loaders;

	// SSR Calls for below the fold content for Bots
	const getBotOnlyPromisesList = () => [
		loadCategoriesByCity(cityCode, lang),
		loadTopCollectionsByCity({
			cityCode,
			language: lang,
			currency,
			limit: COLLECTIONS_PAGE_TOP_COLLECTIONS_LIMIT,
		}),
		loadNearByCitiesByCity({
			cityCode,
		}),
		loadReviewsByCollection({
			collectionId,
			language: lang,
			secondaryCity: secondaryCityCode,
			limit: COLLECTIONS_PAGE_REVIEWS_LIMIT,
		}),
		loadSimilarCollectionsByCollectionId({
			collectionId,
			language: lang,
			currency,
			limit: COLLECTIONS_PAGE_SIMILAR_COLLECTIONS_LIMIT,
		}),
		loadNearbyDestinationsByCityAndSubcategory({
			cityCode,
			subCategoryId: String(SUB_CATEGORY_ID_DAY_TRIPS),
			language: lang,
			currency,
			limit: COLLECTIONS_PAGE_NEARBY_DESTINATIONS_LIMIT,
		}),
		loadPoisByCollectionId({
			collectionId,
			language: lang,
			content: true,
			location: true,
			operatingSchedules: true,
		}),
		loadBlogsByCollection({
			collectionId,
			language: lang,
			limit: COLLECTIONS_PAGE_BLOGS_LIMIT,
		}),
	];

	const isServer = !!req;
	const shouldFetchPayloadLongFormContent =
		isServer &&
		isBot &&
		!UNSUPPORTED_COLLECTION_LFC_LANGUAGES.includes(lang) &&
		!isExternalWhitelabel({ host: getHost(getState()) });

	const payloadLongFormContentPromise = shouldFetchPayloadLongFormContent
		? getPayloadLongFormContent({
				uid: `c-${collectionId}`,
				lang: lang as TLanguages,
				draft: !!bypassCache,
		  }).catch(() => ({} as Record<string, any>))
		: Promise.resolve({} as Record<string, any>);

	const pagePromisesList = [
		loadCollection({ collectionId, cityCode, language: lang, currency }),
		loadProductsByCollectionId({
			collectionId,
			limit,
			lang,
			currencyParam,
			secondaryCityCode,
		}),
		loadCollectionRankingsByCity(cityCode),
		changeCity({ cityCode, language: lang, context: { res } }),
		...(isBot ? getBotOnlyPromisesList() : []),
	];

	const { product_id, utm_source, utm_medium } = query;

	if (isValidUTM(product_id, utm_source, utm_medium)) {
		pagePromisesList.push(
			loadProductById({
				tourGroupId: product_id,
				language: lang,
				currency,
			}),
		);
	}

	const [, serverPayloadLongFormContentResult] = await Promise.allSettled([
		Promise.allSettled(pagePromisesList),
		payloadLongFormContentPromise,
	]);
	const serverPayloadLongFormContent =
		serverPayloadLongFormContentResult.status === 'fulfilled'
			? serverPayloadLongFormContentResult.value
			: {};

	// Extract collection data using Zustand utils
	const collectionInfo = getCollectionById(getState(), collectionId);
	const { content, seoInfo } = collectionInfo ?? {};
	const { title, subtext } = content ?? {};
	const { noIndex: collectionNoIndexTag, metaDescription } = seoInfo ?? {};

	const productListKey = generateProductListKey({
		identifier: collectionId,
		sortType: SORT_MODE_KEY.POPULARITY,
		secondaryCityCode: secondaryCityCode ? secondaryCityCode : undefined,
	});

	const productCards = getProductsByListKey(
		getState(),
		productListKey,
	) as TProductCard[];

	const showRatingsLabelsInCollectionProductCards =
		canShowRatingsLabelInProductsCard(productCards);

	setCollectionProductCardsRatingsLabelVisibility({
		collectionId,
		showLabel: showRatingsLabelsInCollectionProductCards,
	});

	return {
		serverPayloadLongFormContent,
		collectionPageData: {
			title,
			subtext,
			metaDescription,
			collectionNoIndexTag,
			productCards,
		},
	};
};

export const getCollectionSectionProductDataLoaders = ({
	sectionMetadata,
	collectionId,
	options,
	loadProductsByEndpoint,
}: {
	sectionMetadata: TSectionMetadata;
	loadProductsByEndpoint: TStoreState['loadProductsByEndpoint'];
	collectionId: string;
	options: {
		lang: string;
		currency: string;
		sortType?: string;
		limit?: string | number;
		offset?: string | number;
		mediaResourceType?: TMediaResourceType;
	};
}) => {
	const { endpoint } = sectionMetadata;

	const productListKey = getProductListKeyFromSectionMetadata(
		sectionMetadata,
		collectionId,
	);

	return loadProductsByEndpoint({
		key: productListKey,
		endpoint,
		limit: Number(options.limit),
		offset: Number(options.offset || 0),
		currency: options.currency,
		lang: options.lang,
	});
};
