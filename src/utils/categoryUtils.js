import { getWhitelistedCategoryIds } from './hostUtils';
import { getApiString, getBaseUrl, getSEOLanguageLabel } from './urlUtils';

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
}) => {
	const { id: categoryId } = category; // ideally this should be there in every category model. but this is to support older models. like in search
	if (!category || !categoryId) return null;
	const currentLang = paramLang ? getApiString(paramLang) : 'EN';
	const entitySlug = category?.urlSlugs?.[currentLang];
	return `${withBase ? getBaseUrl() : ''}${entitySlug}`;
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

export const getCategoryMetaTags = ({ category }) => {
	if (!category) return null;
	const { supportedLanguages } = category;
	const tags = supportedLanguages.map(lang => {
		return {
			rel: 'alternate',
			hreflang: getSEOLanguageLabel(lang),
			href: `${getCategoryUrl({
				category,
				paramLang: lang,
				withBase: true,
			})}`,
		};
	});
	tags.push({
		rel: 'alternate',
		hreflang: 'x-default',
		href: getCategoryUrl({
			category,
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
	return collectionIds
		.slice(0, 5)
		.map(id => collectionsMap?.[String(id)])
		.map(collection => {
			collection.imageUrl =
				collection.heroImageUrl || collection.cardImageUrl;
			collection.searchType = 'collections';
			return collection;
		});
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
