import type { TCollection } from 'Zustand/entityTypes/collection';
import { getCollectionById } from 'Zustand/slices/collection';
import type { TStoreState } from 'Zustand/type';

import { generateImgixUrl } from '@headout/espeon/utils/image';

import { removeCategoryDefaultParamsKeys } from 'Utils/categoryUtils';
import { getCollectionUrlAsPath } from 'Utils/collectionsUtils';
import {
	getCollectionRatingsScriptMeta,
	getFaqSlicesScriptMeta,
	getListPageScriptMeta,
	getVideoScriptMeta,
	type VideoMetaInfo,
} from 'Utils/metaTagUtils';
import { getLangAlternateTags, isNoIndex } from 'Utils/seoUtils';
import { getBaseUrl, getStringifiedQueryFromObject } from 'Utils/urlUtils';

import { DEVICE_TYPE, PAGE_TYPE } from 'Constants/constants';

import { HERO_IMAGE_PARAMS } from '../constants';

import type { TCollectionHelmetDataParams } from './types';

const buildImgixPreloadUrl = (
	url: string,
	params: (typeof HERO_IMAGE_PARAMS)[keyof typeof HERO_IMAGE_PARAMS],
): string =>
	generateImgixUrl({
		url,
		width: params.width,
		height: params.height,
		density: params.density,
		quality: params.quality,
		...('aspectRatio' in params ? { aspectRatio: params.aspectRatio } : {}),
		format: 'auto',
		autoCrop: true,
		addDarkOverlay: false,
		blurFill: false,
	});

const getHeroImagePreloadUrls = ({
	heroImageUrl,
	productCardImageUrls,
	isMobile,
	isEntertainment,
}: {
	heroImageUrl: string | undefined;
	productCardImageUrls: string[];
	isMobile: boolean;
	isEntertainment: boolean;
}): string[] => {
	// Desktop: always the masthead hero image
	if (!isMobile) {
		if (!heroImageUrl) return [];
		return [
			buildImgixPreloadUrl(
				heroImageUrl,
				HERO_IMAGE_PARAMS.DESKTOP_MASTHEAD,
			),
		];
	}

	// Mobile entertainment: first two vertical poster cards
	if (isEntertainment) {
		return productCardImageUrls.map(url =>
			buildImgixPreloadUrl(url, HERO_IMAGE_PARAMS.MOBILE_VERTICAL_POSTER),
		);
	}

	// Mobile regular: first horizontal product card
	const firstUrl = productCardImageUrls[0];
	if (!firstUrl) return [];
	return [
		buildImgixPreloadUrl(
			firstUrl,
			HERO_IMAGE_PARAMS.MOBILE_HORIZONTAL_CARD,
		),
	];
};

const getCollectionCanonicalUrl = ({
	urlSlugs,
	lang,
}: {
	urlSlugs: Record<string, string>;
	lang: string;
}) =>
	`${getBaseUrl()}${getCollectionUrlAsPath({
		urlSlugs,
		lang,
	})}`;

const shouldShowCollectionRating = (ratingsInfo: {
	averageRating: number;
	ratingsCount: number;
}) => {
	if (!ratingsInfo) return false;
	const { averageRating, ratingsCount } = ratingsInfo;
	return averageRating >= 4 && ratingsCount >= 100;
};

/**
 * Build structured data scripts array for collection page helmet
 */
const getCollectionScripts = ({
	store,
	zState,
	query,
	collectionInfo,
	messages,
	showCollectionRating,
	faqBlock,
	videoData,
}: {
	store: any;
	zState: TStoreState;
	query: Record<string, any>;
	collectionInfo: TCollection;
	messages?: Record<string, any>;
	showCollectionRating: boolean;
	faqBlock: any;
	videoData: VideoMetaInfo | null;
}) => {
	const scripts = [
		getListPageScriptMeta({
			store,
			zState,
			params: query,
			listPageInfo: collectionInfo,
			pageType: PAGE_TYPE.COLLECTION,
			messages,
		}),
	];

	if (showCollectionRating) {
		scripts.push(
			getCollectionRatingsScriptMeta({ collection: collectionInfo }),
		);
	}

	if (faqBlock) {
		scripts.push(getFaqSlicesScriptMeta(faqBlock));
	}

	if (videoData) {
		scripts.push(getVideoScriptMeta(videoData));
	}

	return scripts;
};

/**
 * Generate Payload Long Form Content UID for collection
 * @param collectionId Collection ID
 * @returns Payload UID (e.g., 'c-189')
 */
export const getPayloadLongFormUID = (collectionId: string): string => {
	return `c-${collectionId}`;
};

/**
 * Extract video data from collection medias for metadata generation
 * @param collection Collection data from Zustand store
 * @param deviceType Current device type (MOBILE or DESKTOP)
 * @returns VideoMetaInfo object if video is available and valid, null otherwise
 */
export const getCollectionVideoMetaInfo = (
	collection: TCollection | undefined,
	deviceType: string,
): VideoMetaInfo | null => {
	if (!collection?.medias) return null;

	const videos = collection.medias.filter(m => m.type === 'VIDEO');
	if (!videos || videos.length === 0) return null;

	const video = videos[0];
	const { url, metadata } = video;

	if (!metadata) return null;

	const { videoDuration: duration, uploadDate } = metadata;
	if (!duration || !uploadDate) return null;

	// TODO: Check what is this used for
	// Check if video should be displayed on UI based on device type
	const isVideoAvailableOnUI =
		deviceType === DEVICE_TYPE.MOBILE ? false : true;

	if (!isVideoAvailableOnUI) return null;

	const heroImageUrl = collection.medias.find(m => m.type === 'IMAGE')?.url;
	const { displayName, content } = collection;
	const { subtext } = content ?? {};

	return {
		url,
		name: displayName || '',
		description: subtext || '',
		thumbnailUrl: heroImageUrl || '',
		duration,
		uploadDate,
	};
};

/**
 * Get collection video data from Zustand store
 * Wrapper around getCollectionVideoMetaInfo that fetches the collection first
 * @param state Zustand store state
 * @param collectionId Collection ID
 * @param deviceType Current device type
 * @returns VideoMetaInfo object if available, null otherwise
 */
export const getCollectionVideoData = (
	state: TStoreState,
	collectionId: string | number,
	deviceType: string,
): VideoMetaInfo | null => {
	const collection = getCollectionById(state, collectionId);
	return getCollectionVideoMetaInfo(collection, deviceType);
};

/**
 * Generate helmet metadata for collection pages
 * Builds comprehensive SEO and metadata including:
 * - Title and meta description
 * - Canonical URL and no-index tags
 * - Language alternate tags
 * - Open Graph image parameters
 * - Structured data scripts (ratings, FAQ, video)
 *
 * @param params - Parameters for generating helmet data
 * @returns Helmet functions object with all metadata
 *
 * @example
 * ```ts
 * const helmetFunctions = getCollectionHelmetData({
 *   collectionInfo,
 *   urlSlugs,
 *   lang: 'en',
 *   query,
 *   supportedLanguages: ['EN', 'ES', 'FR'],
 *   isCityNoIndex: false,
 *   overrideNoIndexForOldQueryParams: false,
 *   currentUrl: 'https://example.com/collection',
 *   store,
 *   id: '189',
 *   deviceType: 'DESKTOP',
 *   zStore,
 *   serverPayloadLongFormContent,
 *   messages,
 *   getOpenGraphImageParamters
 * });
 * ```
 */
export const getCollectionHelmetData = (
	params: TCollectionHelmetDataParams,
) => {
	const {
		collectionInfo,
		urlSlugs,
		lang,
		query,
		supportedLanguages,
		isCityNoIndex,
		overrideNoIndexForOldQueryParams,
		currentUrl,
		store,
		id,
		deviceType,
		zState,
		serverPayloadLongFormContent,
		messages,
		getOpenGraphImageParamters,
		productCardImageUrls,
		isEntertainment,
	} = params;

	const { content, seoInfo, ratings } = collectionInfo ?? {};
	const { title } = content ?? {};
	const { noIndex: collectionNoIndexTag, metaDescription } = seoInfo ?? {};

	// Calculate query params string
	const queryParamsString = getStringifiedQueryFromObject(
		removeCategoryDefaultParamsKeys(query),
	);

	// Determine if collection should be no-indexed
	const isCollectionNoIndex = isNoIndex({
		isCityNoIndex,
		lang,
		overrideNoIndexForOldQueryParams,
		supportedLanguages,
		noIndexTag: collectionNoIndexTag,
	});

	// Extract FAQ blocks from payload content
	const { payloadData } = serverPayloadLongFormContent || {};
	const payloadBlocks = payloadData?.data?.content?.blocks ?? [];
	const faqBlock = payloadBlocks.find(
		(block: any) => block?.blockType === 'accordion',
	);

	// Extract video metadata
	const videoData = getCollectionVideoData(zState, id, deviceType);

	// Determine if collection rating should be shown
	const showCollectionRating = ratings
		? shouldShowCollectionRating({
				averageRating: ratings.value,
				ratingsCount: ratings.count,
		  })
		: false;

	const isMobile = deviceType === DEVICE_TYPE.MOBILE;
	const heroImageUrl = collectionInfo?.medias?.find(
		m => m.type === 'IMAGE',
	)?.url;
	const heroImagePreloadUrls = getHeroImagePreloadUrls({
		heroImageUrl,
		productCardImageUrls: productCardImageUrls ?? [],
		isMobile,
		isEntertainment: isEntertainment ?? false,
	});

	return {
		title,
		metaDescription,
		canonicalUrl: getCollectionCanonicalUrl({
			urlSlugs,
			lang,
		}),
		isNoIndex: isCollectionNoIndex,
		metaTags: getLangAlternateTags({
			urlSlugs,
			lang,
			queryParamsString,
			supportedLanguages: supportedLanguages?.map(l => l.toLowerCase()),
		}),
		openGraphImageParamters: getOpenGraphImageParamters({
			state: store.getState(),
			id,
			url: currentUrl,
			title: title || '',
		}),
		currentUrl,
		scripts: getCollectionScripts({
			store,
			zState,
			query,
			collectionInfo,
			messages,
			showCollectionRating,
			faqBlock,
			videoData,
		}),
		heroImagePreloadUrls,
	};
};
