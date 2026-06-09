import type {
	TBannerImageData,
	TOpenGraphImageParams,
	TOpenGraphImageResult,
} from 'Containers/common/collectionsPage/utils/types';

import { getCityUrlAsPath, getGlobalPageUrlAsPath } from 'Utils/cityUtils';
import { getBannerImage } from 'Utils/metaTagUtils';
import {
	EMPTY_ARRAY,
	getCollectionCardById,
	getCollectionCardIdsByCityCode,
} from 'Utils/stateUtils';
import { getApiString, getStringifiedQueryFromObject } from 'Utils/urlUtils';
import type { TIntlAdapter } from 'I18n/types';

import {
	COLLECTIONS_LIMIT,
	CURRENT_PAGE_URL,
	GLOBAL_CITY_CODE,
	PAGE_TYPE,
} from 'Constants/constants';

export const getCollectionUrlAsPath = ({
	urlSlugs,
	lang = 'en',
	city = '',
}: {
	urlSlugs: Record<string, string>;
	lang?: string;
	city?: string;
}) => {
	let slug = urlSlugs?.[getApiString(lang) || 'EN'];

	if (city) slug += `?city=${city}`;

	return slug;
};

let topCollectionCardInfoCache: {
	collectionCardsById: unknown;
	collectionIds: unknown;
	result: any[];
} | null = null;

export const getTopCollectionCardInfoByCityCode = (
	state: any,
	cityCode: any,
) => {
	const collectionIds = getCollectionCardIdsByCityCode(
		state,
		cityCode || GLOBAL_CITY_CODE,
	);

	if (!collectionIds || collectionIds.length === 0) {
		return EMPTY_ARRAY;
	}

	const collectionCardsById = state?.collectionsStore?.byCardIds;
	const cache = topCollectionCardInfoCache;
	if (
		cache &&
		cache.collectionIds === collectionIds &&
		cache.collectionCardsById === collectionCardsById
	) {
		return cache.result;
	}

	const result = collectionIds
		.slice(0, 3)
		.map((collectionId: any) => getCollectionCardById(state, collectionId));

	topCollectionCardInfoCache = {
		collectionCardsById,
		collectionIds,
		result,
	};

	return result;
};
export const getPaginationParams = ({ query, id, type }: any) => {
	const { limit, offset } = query;
	return getStringifiedQueryFromObject({
		limit,
		offset,
		collectionId: id,
		type,
	});
};

export const getBreadcrumbsForCollectionPage = ({
	collection,
	city,
	lang,
	intl,
}: {
	collection: any;
	city: any;
	lang: any;
	intl: TIntlAdapter;
}) => {
	const { displayName } = city;
	const urlSlugs = city.urlSlugs;
	const { displayName: collectionDisplayName, parentCollections } =
		collection;
	let linkTexts = [
			intl.t('BREADCRUMB_HOME'),
			intl.formatMessage('THINGS_TO_DO_IN_CITY', displayName),
		],
		linkUrls = [
			getGlobalPageUrlAsPath({ lang }),
			getCityUrlAsPath({ lang, urlSlugs }),
		];

	if (parentCollections?.length > 0) {
		linkTexts = linkTexts.concat(
			parentCollections.map(
				(parentCollection: any) => parentCollection?.displayName,
			),
		);
		linkUrls = linkUrls.concat(
			parentCollections.map((parentCollection: any) =>
				parentCollection.active
					? getCollectionUrlAsPath({
							urlSlugs: parentCollection.urlSlugs,
							lang,
					  })
					: '',
			),
		);
	}
	linkTexts.push(collectionDisplayName);
	linkUrls.push(CURRENT_PAGE_URL);

	return { linkTexts, linkUrls };
};

export const getCollectionLimit = (currentPage: string) => {
	switch (currentPage) {
		case PAGE_TYPE.HOME:
			return COLLECTIONS_LIMIT.GLOBAL_HOMEPAGE;
		case PAGE_TYPE.PLACES_TO_VISIT:
			return COLLECTIONS_LIMIT.PLACES_TO_VISIT;
		default:
			return COLLECTIONS_LIMIT.DEFAULT;
	}
};

export const getCollectionSitemapPageListURLParams = ({
	filter,
	limit,
	offset,
}: {
	filter?: string;
	limit: string;
	offset: string;
}) => {
	let apiFilter = '';
	if (filter) {
		const characterRange = filter.split('-');
		apiFilter = `start=${characterRange?.[0]}&end=${characterRange[1]}&`;
	}
	const urlParams = `${apiFilter}limit=${limit}&offset=${offset}`;
	return urlParams;
};

export const getCollectionSitemapFilterSlug = (filter: string) =>
	filter?.substring('filter'.length + 1) ?? '';

export const getCollectionSitemapPageSlug = (page: string) =>
	page.split('-')[1];

export const getCollectionSitemapBasePath = ({
	lang,
	filter,
	page,
}: {
	lang?: string;
	filter?: string;
	page?: string | number;
}) => {
	const skipPage = page && +page === 1;
	return `${
		lang && lang.toLowerCase() !== 'en' ? `/${lang}` : ``
	}/collections/${filter ? `filter-${filter}/` : ''}${
		page && !skipPage ? `p-${page}/` : ''
	}`;
};

export const getCollectionSitemapBaseHref = ({
	lang,
	filter,
	page,
}: {
	lang?: string;
	filter?: string;
	page?: string | number;
}) => {
	const skipPage = page && +page === 1;
	return `${
		lang && lang.toLowerCase() !== 'en' ? `/[lang]` : ``
	}/collections/${filter ? `[filter]/` : ''}${
		page && !skipPage ? `[page]/` : ''
	}`;
};

export const isValidUTM = (
	productId: string | number,
	utmSource: string,
	utmMedium: string,
) => {
	if (!productId) return false;
	switch (utmSource) {
		case 'google':
			return utmMedium === 'ttd';
		case 'facebook':
			return utmMedium === 'cpc';
		default:
			return false;
	}
};

export const getCollectionListSortKey = (sortType: string) => {
	if (!sortType) return '';
	return `sort-type=${sortType}`;
};

export const getCollectionPageUrl = (collectionId: string) => {
	return `/collection/${collectionId}`;
};

export const getCollectionImageData = ({
	state,
	id: collectionId,
}: Pick<TOpenGraphImageParams, 'state' | 'id'>): TBannerImageData => {
	const collectionData = getCollectionCardById(state, collectionId);
	const imageUrl = collectionData?.cardImageUrl;
	return getBannerImage({
		imageUrl,
		width: 768,
		desktopImageHeight: 479,
		mobileImageHeight: 895,
	}) as TBannerImageData;
};

export const getOpenGraphImageParamters = ({
	state,
	id: imgId,
	url,
	title,
}: TOpenGraphImageParams): TOpenGraphImageResult => {
	const imageData = getCollectionImageData({ state, id: imgId });
	const params: TOpenGraphImageResult = {
		url,
		title,
		imageData: {},
	};
	if ('imageUrl' in imageData && imageData.imageUrl) {
		params.imageData = imageData;
	}
	return params;
};
