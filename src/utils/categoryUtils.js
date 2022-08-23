import { getApiString, getBaseUrl, getSEOLanguageLabel } from './urlUtils';
import { getWhitelistedCategoryIds } from './hostUtils';
import { DUBAI_THEME_PARKS_COLLECTIONS } from 'Constants/constants';

export const getParams = category => {
	if (!category) return ``;
	const { tags = [], id } = category;
	return `tags=${tags.join(',')}&categoryId=${id}`;
};

export const getCategoryId = ({ location, params }) => {
	return (params && params.id) || location.query.id;
};

export const getCityFromLocationObject = location => {
	return getApiString(location.query.city);
};

export const getCategoryUrl = ({
	category,
	paramLang = 'en',
	withBase = false,
	isAmp = false,
}) => {
	const { id: categoryId } = category; // ideally this should be there in every category model. but this is to support older models. like in search
	if (!category || !categoryId) return null;
	const currentLang = paramLang ? getApiString(paramLang) : 'EN';
	const entitySlug = category?.urlSlugs?.[currentLang];
	const ampQueryParam = isAmp ? '?amp=1' : '';
	return `${withBase ? getBaseUrl() : ''}${entitySlug}${ampQueryParam}`;
};

export const isNoIndex = ({ category, paramLang }) => {
	if (!category) return true; // tour-list pages
	const { supportedLanguages, noIndex } = category;
	if (noIndex === true) return true;
	if (supportedLanguages.contains(getApiString(paramLang))) {
		return false;
	}
	return true;
};

export const getCategoryMetaTags = ({ category, isAmp = false }) => {
	if (!category) return null;
	const { supportedLanguages } = category;
	const tags = supportedLanguages.map(lang => {
		return {
			rel: 'alternate',
			hreflang: getSEOLanguageLabel(lang),
			href: `${getCategoryUrl({
				category,
				paramLang: lang,
				isAmp,
				withBase: true,
			})}`,
		};
	});
	tags.push({
		rel: 'alternate',
		hreflang: 'x-default',
		href: getCategoryUrl({
			category,
			isAmp,
			withBase: true,
		}),
	});
	return tags;
};

export const getWhitelistedCategoryUrl = ({ host }) => {
	const whitelistedCategoryIds = getWhitelistedCategoryIds({ host });
	if (whitelistedCategoryIds) {
		return `/category/${whitelistedCategoryIds[0]}`;
	}
	return null;
};

export const showCategories = ({ host }) =>
	!getWhitelistedCategoryIds({ host });

export const getDetailedCollectionData = (collectionIds, collectionsMap) => {
	if (!collectionsMap) return;
	return collectionIds.slice(0, 5).map(id => collectionsMap?.[String(id)]);
};

export const getProductListDetails = (
	productListByCityCode,
	pageSortingParams,
) => {
	const productIds =
		productListByCityCode?.[pageSortingParams]?.productIdList || [];
	let nextPageUrl;
	let prevPageUrl;
	let nextPageOffset;
	let prevPageOffset;
	let totalItems;
	const productListInfo =
		productListByCityCode?.[pageSortingParams]?.lastUpdatedPageInfo;
	const totalExperiencesWithoutFilters =
		productListByCityCode?.[pageSortingParams]?.metaData?.unFilteredMetaData
			?.totalCount;
	if (productListInfo) {
		const { nextUrl, prevUrl, nextOffset, prevOffset, total } =
			productListInfo;
		nextPageUrl = nextUrl;
		prevPageUrl = prevUrl;
		nextPageOffset = nextOffset;
		prevPageOffset = prevOffset;
		totalItems = total;
	}
	const isFetching = productListByCityCode?.[pageSortingParams]?.isFetching;
	const isLoading = isFetching === undefined ? true : isFetching;
	return {
		isLoading,
		nextPageUrl,
		prevPageUrl,
		productIds,
		totalItems,
		totalExperiencesWithoutFilters,
		nextOffset: nextPageOffset,
		prevOffset: prevPageOffset,
	};
};

export const sortCollectionIdsForDubaiThemeParks = collectionIds => {
	const sortedCollectionIds = [...collectionIds];

	sortedCollectionIds.sort((a, b) => {
		const firstCollectionIndex = DUBAI_THEME_PARKS_COLLECTIONS.indexOf(a);
		const secondCollectionIndex = DUBAI_THEME_PARKS_COLLECTIONS.indexOf(b);

		switch (true) {
			case firstCollectionIndex === -1 && secondCollectionIndex === -1:
				return 0;
			case firstCollectionIndex === -1:
				return 1;
			case secondCollectionIndex === -1:
				return -1;
			default:
				return firstCollectionIndex - secondCollectionIndex;
		}
	});

	return sortedCollectionIds;
};
