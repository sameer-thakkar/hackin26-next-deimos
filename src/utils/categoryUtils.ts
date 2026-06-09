import {
	getCitiesMap as getZCitiesMap,
	getCityByCode as getZCityByCode,
	getCityIdByCode as getZCityIdByCode,
} from 'Zustand/slices/cities/utils';

import type { TCategoriesAndSubCategoriesInfoItem } from 'Components/common/categoriesAndSubCategories/interface';

import {
	getCityUrlAsPath,
	getCityUrlHref,
	getGlobalPageUrlAsPath,
	getGlobalPageUrlHref,
} from 'Utils/cityUtils';
import { sanitiseURLProtocol } from 'Utils/imageUtils';
import { getPlacesToVisitSlug } from 'Utils/placesToVisit';
import PlatformUtils from 'Utils/platformUtils';
import {
	getCategoriesInfoByCityCode,
	getCategoriesInfoById,
	getCollectionCardById,
	getCollectionCardIdsByCityCode,
	getCurrenciesMap,
	getSubCategoriesInfoById,
} from 'Utils/stateUtils';
import { replaceNotAlphaNumbericWithHyphen } from 'Utils/stringUtils';
import {
	addQueryParamToString,
	getApiString,
	getBaseUrl,
	getSEOLanguageLabel,
	getUrlSlugByLang,
} from 'Utils/urlUtils';
import { intlAdapter } from 'I18n/intlAdapter';
import type { TIntlMessages } from 'I18n/types';

import type { TCategory } from 'ReduxTypes/categories';

import {
	ALL_COLLECTIONS,
	ALL_SUB_CATEGORIES,
	CATEGORY_PAGE_DEFAULT_SORTING_PARAMS,
	FILTER_VIEW_PAGE_TYPE,
	GLOBAL_CITY_CODE,
	TICKET_CATEGORY_ID,
} from 'Constants/constants';

import { isServer } from './envUtils';

const getOwnPropsZState = (ownProps: OwnPropsType) => ownProps?.zState ?? {};

const getCategoryDropdownCitiesMap = (ownProps: OwnPropsType) => {
	const citiesMap = getZCitiesMap(getOwnPropsZState(ownProps));
	if (Object.keys(citiesMap).length > 0) {
		return citiesMap;
	}

	return ownProps?.citiesMap ?? citiesMap;
};

const getParams = (category: any) => {
	if (!category) return ``;
	const { tags = [], id } = category;
	return `tags=${tags.join(',')}&categoryId=${id}`;
};

const getCategoryId = ({ location, params }: any) => {
	return (params && params.id) || location?.query?.id;
};

export const getCityFromLocationObject = (location: any) => {
	return getApiString(location?.query?.city);
};

export const getCategoryUrl = ({
	category,
	paramLang = 'en',
	withBase = false,
}: {
	category: TCategory;
	paramLang?: string;
	withBase?: boolean;
}) => {
	const { id: categoryId } = category; // ideally this should be there in every category model. but this is to support older models. like in search
	if (!category || !categoryId) return null;
	const currentLang = paramLang ? getApiString(paramLang) : 'EN';
	const entitySlug = category?.urlSlugs?.[currentLang];
	return `${withBase ? getBaseUrl() : ''}${entitySlug}`;
};

const isNoIndex = ({ category, paramLang }: any) => {
	if (!category) return true; // tour-list pages
	const { supportedLanguages, noIndex } = category;
	if (noIndex === true) return true;
	if (supportedLanguages.contains(getApiString(paramLang))) {
		return false;
	}
	return true;
};

const getCategoryMetaTags = ({ category }: any) => {
	if (!category) return null;
	const { supportedLanguages } = category;
	const tags = supportedLanguages.map((lang: any) => {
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

export const getDetailedCollectionData = (
	collectionIds: any,
	collectionsMap: any,
	citiesMap: Record<string, any>,
) => {
	if (!collectionsMap || !collectionIds) return;
	return collectionIds
		.slice(0, 5)
		.map((id: any) => collectionsMap?.[String(id)])
		.map((collection: any) => {
			collection.imageUrl =
				collection.heroImageUrl || collection.cardImageUrl;
			collection.searchType = 'collections';
			collection.countryDisplayName =
				citiesMap?.[collection?.cityCode]?.country?.displayName;
			return collection;
		});
};

export const getProductListCatSubcatId = (
	productListByCityCode: any,
	pageSortingParams: string,
	subCategoryId: string,
	categoryId: string,
) => {
	pageSortingParams = pageSortingParams ?? '';

	if (subCategoryId) {
		if (!pageSortingParams.includes('subCategoryId')) {
			pageSortingParams = addQueryParamToString(pageSortingParams, {
				subCategoryId: subCategoryId,
			});
		}
	} else if (categoryId) {
		if (!pageSortingParams.includes('categoryId')) {
			pageSortingParams = addQueryParamToString(pageSortingParams, {
				categoryId: categoryId,
			});
		}
	}

	return getProductListDetails(productListByCityCode, pageSortingParams);
};
export const getProductListDetails = (
	productListByCityCode: any,
	pageSortingParams: any,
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

export const checkIfTicketCategory = (categoryDetails: Partial<TCategory>) => {
	return Number(categoryDetails.id) === TICKET_CATEGORY_ID;
};

export const getCatSubCatOGImageParams = ({
	zState,
	url,
	title,
	cityCode,
}: {
	zState?: any;
	url: string;
	title: string;
	cityCode: string;
}) => {
	const resolvedZState = zState ?? {};
	const imageUrl = getZCityByCode(resolvedZState, cityCode)?.imageURL;
	const isDesktop = PlatformUtils.isDesktop();
	const height = isDesktop ? 319 : 895;
	const width = 768;
	const imageData = imageUrl
		? {
				imageUrl: sanitiseURLProtocol(
					imageUrl,
					`auto=compress&w=${width}&h=${height}&fit=min`,
				),
				width,
				height,
		  }
		: {};
	return {
		title,
		url,
		...(imageData?.imageUrl && {
			imageData: imageData,
		}),
	};
};

type OwnPropsType = {
	id?: string;
	cityCode?: string;
	citiesMap?: Record<string, any>;
	isHeaderDropdown?: boolean;
	isFilters?: boolean;
	subCategoryCarousel?: boolean;
	lang?: string;
	isExperiencePage?: boolean;
	isOnCollectionPage?: boolean;
	isOnTicketedSubCategoryPage?: boolean;
	primaryCategory?: string | number;
	parentSpan?: any;
	messages?: TIntlMessages;
	zState?: {
		cities?: Record<string, any>;
	};
};

type TFilterViewCityId = string | number | null | undefined;

const hasValidFilterViewCityId = (cityId: TFilterViewCityId) =>
	cityId !== null &&
	cityId !== undefined &&
	cityId !== '' &&
	cityId !== 'undefined';

/**
 * Extracts the city id from city category/subcategory pretty URLs.
 *
 * City filter-view slugs encode city id as the trailing `~<cityId>` segment,
 * and client-side Next data requests can expose the same slug with a `.json`
 * suffix. Query strings and hashes are ignored before parsing.
 */
export const getCityIdFromFilterViewUrlSlug = (urlSlug?: string | null) =>
	urlSlug
		?.split(/[?#]/)[0]
		?.replace(/\.json$/, '')
		?.match(/~(\d+)\/?$/)?.[1];

const getResolvedFilterViewCityId = ({
	cityId,
	urlSlug,
}: {
	cityId: TFilterViewCityId;
	urlSlug?: string | null;
}) =>
	hasValidFilterViewCityId(cityId)
		? cityId
		: getCityIdFromFilterViewUrlSlug(urlSlug);

const getFilterViewUrlHref = ({
	route,
	id,
	lang = 'en',
	cityId,
}: {
	route: 'category' | 'subcategory';
	id: string | number;
	lang?: string;
	cityId: TFilterViewCityId;
}) => {
	const queryParams = new URLSearchParams({
		id: String(id),
		lang,
	});

	if (hasValidFilterViewCityId(cityId)) {
		queryParams.set('cityId', String(cityId));
	}

	return `/[lang]/${route}/[id]/?${queryParams.toString()}`;
};

const getCategoryUrlHref = ({
	id,
	lang = 'en',
	cityId,
}: {
	id: string | number;
	lang?: string;
	cityId: TFilterViewCityId;
}) => getFilterViewUrlHref({ route: 'category', id, lang, cityId });

const getSubCategoryUrlHref = ({
	id,
	lang = 'en',
	cityId,
}: {
	id: string | number;
	lang?: string;
	cityId: TFilterViewCityId;
}) => getFilterViewUrlHref({ route: 'subcategory', id, lang, cityId });

const getTourListPageAsPath = ({ lang, cityCode }: any) =>
	cityCode &&
	`${
		lang && lang !== 'en' ? `/${lang}` : ''
	}/tours/${replaceNotAlphaNumbericWithHyphen(cityCode?.toLowerCase())}/`;

const getTourListPageHref = ({ lang, cityCode }: any) =>
	getTourListPageAsPath({ lang, cityCode });

export const getAllPlacesToVisitURL = ({ lang, cityCode }: any) =>
	cityCode &&
	`${lang && lang !== 'en' ? `/${lang}` : ''}/${getPlacesToVisitSlug(
		lang,
	)}-pv-${replaceNotAlphaNumbericWithHyphen(cityCode?.toLowerCase())}/`;

export const categoryDropdownProps = (
	state: object,
	ownProps: OwnPropsType,
) => {
	const collectionCardIds = getCollectionCardIdsByCityCode(
		state,
		ownProps.cityCode,
	);
	// @ts-expect-error TS(7034): Variable 'collectionInfoByCardIds' implicitly has ... Remove this comment to see the full error message
	let collectionInfoByCardIds = [];
	collectionCardIds &&
		collectionCardIds.forEach((id: any) =>
			collectionInfoByCardIds.push(getCollectionCardById(state, id)),
		);
	return {
		categoriesAndSubCategoriesInfo: getCategoriesAndSubCategoriesInfo(
			state,
			ownProps,
		),
		// @ts-expect-error TS(7005): Variable 'collectionInfoByCardIds' implicitly has ... Remove this comment to see the full error message
		collectionInfoByCardIds,
		citiesMap: getCategoryDropdownCitiesMap(ownProps),
		currenciesMap: getCurrenciesMap(state),
	};
};

export const getCategoriesAndSubCategoriesInfo = (
	state: any,
	ownProps: OwnPropsType,
): Array<TCategoriesAndSubCategoriesInfoItem> => {
	const {
		cityCode = GLOBAL_CITY_CODE,
		isHeaderDropdown,
		isFilters,
		subCategoryCarousel,
		lang,
		isOnTicketedSubCategoryPage,
		parentSpan,
		messages,
	} = ownProps;
	const zState = getOwnPropsZState(ownProps);
	// eslint-disable-next-line @typescript-eslint/no-require-imports -- server-only Datadog tracer
	const tracer = isServer() ? require('dd-trace') : null;
	const activeSpan = tracer?.scope()?.active();
	const getCategoriesAndSubCategoriesInfoSpan = tracer?.startSpan(
		'get_categories_and_subcategories_info',
		{
			childOf: parentSpan ?? activeSpan,
		},
	);
	try {
		const intlLocal = intlAdapter({ messages });
		let categoriesByCityCode = getCategoriesInfoByCityCode(state, cityCode);
		const cityId = getZCityIdByCode(zState, cityCode);
		let categoriesAndSubCategoriesInfo = [];
		const currentCityDisplayName = getZCityByCode(
			zState,
			cityCode,
		)?.displayName;
		const topAttractionsTitle =
			cityCode === GLOBAL_CITY_CODE
				? intlLocal.t('TOP_ATTRACTION.GLOBAL')
				: currentCityDisplayName
				? intlLocal.formatMessage(
						'TOP_ATTRACTION.CITY',
						currentCityDisplayName,
				  )
				: intlLocal.t('TOP_ATTRACTION.NO_CITY');

		if (isHeaderDropdown) {
			categoriesAndSubCategoriesInfo.push({
				name: topAttractionsTitle,
				id: ALL_COLLECTIONS,
				isCategory: true,
				as: getAllPlacesToVisitURL({ lang, cityCode }),
				actualName: '',
			});
		}

		if (isFilters && cityCode && cityCode !== GLOBAL_CITY_CODE) {
			categoriesAndSubCategoriesInfo.push({
				name: intlLocal.t('CATEGORY_PAGE.ALL'),
				id: ALL_COLLECTIONS,
				isCategory: true,
				href: getTourListPageHref({ lang, cityCode }),
				as: getTourListPageAsPath({ lang, cityCode }),
				actualName: '',
			});
		}

		categoriesByCityCode?.forEach((id: any) => {
			const categoryInfoById = getCategoriesInfoById(state, id, cityCode);
			const { name, subCategories, urlSlugs, displayName, heading } =
				categoryInfoById || {};
			const categoryUrlAsPath = getUrlSlugByLang({ urlSlugs, lang });
			const categoryUrlCityId = getResolvedFilterViewCityId({
				cityId,
				urlSlug: categoryUrlAsPath,
			});
			const categoryUrlHref = getCategoryUrlHref({
				id,
				lang,
				cityId: categoryUrlCityId,
			});

			categoriesAndSubCategoriesInfo.push({
				actualName: name,
				name: displayName || name,
				id,
				isCategory: true,
				href: categoryUrlHref,
				as: categoryUrlAsPath,
				subCategories,
				heading,
			});

			if (subCategoryCarousel && !isOnTicketedSubCategoryPage) {
				categoriesAndSubCategoriesInfo.push({
					name: intlLocal.t('CATEGORY_PAGE.ALL'),
					id: ALL_SUB_CATEGORIES,
					isCategory: false,
					href: categoryUrlHref,
					as: categoryUrlAsPath,
					categoryId: id,
					actualName: '',
				});
			}

			subCategories?.forEach((subCategory: any) => {
				const subCategoryInfoById = getSubCategoriesInfoById(
					state,
					subCategory,
					cityCode,
				);
				const { name, urlSlugs, displayName, heading } =
					subCategoryInfoById || {};
				const subCategoryUrlAsPath = getUrlSlugByLang({
					urlSlugs,
					lang,
				});
				const subCategoryUrlCityId = getResolvedFilterViewCityId({
					cityId,
					urlSlug: subCategoryUrlAsPath,
				});
				categoriesAndSubCategoriesInfo.push({
					actualName: name,
					name: displayName || name,
					id: subCategory,
					isCategory: false,
					href: getSubCategoryUrlHref({
						id: subCategory,
						lang,
						cityId: subCategoryUrlCityId,
					}),
					as: subCategoryUrlAsPath,
					categoryId: id,
					heading,
				});
			});
		});

		return categoriesAndSubCategoriesInfo;
	} finally {
		getCategoriesAndSubCategoriesInfoSpan?.finish();
	}
};

export const getSubCategoriesInfoByCategoryId = (
	categoriesAndSubCategoriesInfo: Array<TCategoriesAndSubCategoriesInfoItem>,
	selectedCategoryId: number,
) => {
	let subCategoryInfo: Array<TCategoriesAndSubCategoriesInfoItem> = [];
	categoriesAndSubCategoriesInfo.forEach((category: any) => {
		const { categoryId } = category;
		if (categoryId === selectedCategoryId) subCategoryInfo.push(category);
	});
	return subCategoryInfo;
};

export const getBreadCrumbsForFilterViewPage = ({
	pageType,
	lang,
	cityDisplayName,
	cityUrlSlugs,
	categoryId,
	cityId,
	categoryUrlSlugs,
	categoryDisplayName,
	cityCode,
	name,
	subCategoryDisplayName,
	messages,
	intl,
}: any) => {
	const intlLocal = intl ?? intlAdapter({ messages });
	// @ts-expect-error TS(7034): Variable 'linkTexts' implicitly has type 'any[]' i... Remove this comment to see the full error message
	let linkTexts;
	// @ts-expect-error TS(7034): Variable 'linkHrefs' implicitly has type 'any[]' i... Remove this comment to see the full error message
	let linkHrefs;
	// @ts-expect-error TS(7034): Variable 'linkUrls' implicitly has type 'any[]' in... Remove this comment to see the full error message
	let linkUrls;

	const globalPageHref = getGlobalPageUrlHref({ lang });
	const globalPageAsPath = getGlobalPageUrlAsPath({ lang });
	const cityUrlAsPath = cityDisplayName
		? getCityUrlAsPath({
				lang,
				urlSlugs: cityUrlSlugs,
		  })
		: '';
	const cityUrlHref = cityDisplayName
		? cityUrlAsPath || getCityUrlHref({ lang, cityCode })
		: '';
	const categoryUrlAsPath = categoryUrlSlugs
		? getUrlSlugByLang({
				lang,
				urlSlugs: categoryUrlSlugs,
		  })
		: null;
	const categoryUrlHref = categoryId
		? getCategoryUrlHref({
				lang,
				id: categoryId,
				cityId: getResolvedFilterViewCityId({
					cityId,
					urlSlug: categoryUrlAsPath,
				}),
		  })
		: null;
	switch (pageType) {
		case FILTER_VIEW_PAGE_TYPE.PERSONA:
		case FILTER_VIEW_PAGE_TYPE.CATEGORY:
			linkTexts = cityDisplayName
				? [
						intlLocal.t('BREADCRUMB_HOME'),
						intlLocal.formatMessage(
							'THINGS_TO_DO_IN_CITY',
							cityDisplayName,
						),
						categoryDisplayName,
				  ]
				: [intlLocal.t('BREADCRUMB_HOME'), name];
			linkHrefs = cityDisplayName
				? [globalPageHref, cityUrlHref, '']
				: [globalPageHref, ''];
			linkUrls = cityDisplayName
				? [globalPageAsPath, cityUrlAsPath, '']
				: [globalPageAsPath, ''];
			break;
		case FILTER_VIEW_PAGE_TYPE.SUB_CATEGORY:
			linkTexts = cityDisplayName
				? [
						intlLocal.t('BREADCRUMB_HOME'),
						intlLocal.formatMessage(
							'THINGS_TO_DO_IN_CITY',
							cityDisplayName,
						),
						categoryDisplayName,
						subCategoryDisplayName,
				  ]
				: [intlLocal.t('BREADCRUMB_HOME'), categoryDisplayName, name];
			linkHrefs = cityDisplayName
				? [globalPageHref, cityUrlHref, categoryUrlHref, '']
				: [globalPageHref, categoryUrlHref, ''];
			linkUrls = cityDisplayName
				? [globalPageAsPath, cityUrlAsPath, categoryUrlAsPath, '']
				: [globalPageAsPath, categoryUrlAsPath, ''];
			break;
		case FILTER_VIEW_PAGE_TYPE.TOUR_LIST_PAGE:
			linkTexts = cityDisplayName
				? [
						intlLocal.t('BREADCRUMB_HOME'),
						intlLocal.formatMessage(
							'THINGS_TO_DO_IN_CITY',
							cityDisplayName,
						),
						intlLocal.formatMessage(
							'TOP_EXPERIENCES_IN_CITY',
							cityDisplayName,
						),
				  ]
				: [intlLocal.t('BREADCRUMB_HOME'), ''];
			linkHrefs = cityDisplayName
				? [globalPageHref, cityUrlHref, '']
				: [globalPageHref, ''];
			linkUrls = cityDisplayName
				? [globalPageAsPath, cityUrlAsPath, '']
				: [globalPageAsPath, ''];
			break;
		default:
			linkTexts = [];
			linkHrefs = [];
			linkUrls = [];
			break;
	}
	return {
		// @ts-expect-error TS(7005): Variable 'linkTexts' implicitly has an 'any[]' typ... Remove this comment to see the full error message
		linkTexts,
		// @ts-expect-error TS(7005): Variable 'linkUrls' implicitly has an 'any[]' type... Remove this comment to see the full error message
		linkUrls,
		// @ts-expect-error TS(7005): Variable 'linkHrefs' implicitly has an 'any[]' typ... Remove this comment to see the full error message
		linkHrefs,
	};
};

export const removeCategoryDefaultParamsKeys = (query: any) => {
	const newQuery = Object.assign({}, query);
	Object.keys(newQuery).forEach(key => {
		if (!CATEGORY_PAGE_DEFAULT_SORTING_PARAMS.includes(key)) {
			delete newQuery[key];
		}
	});
	return newQuery;
};

export const getSubCategoryCanonicalUrl = ({ urlSlugs, lang }: any) =>
	`${getBaseUrl()}${getUrlSlugByLang({
		urlSlugs,
		lang,
	})}`;

export const getCategoryCanonicalUrl = ({ urlSlugs, lang }: any) =>
	`${getBaseUrl()}${getUrlSlugByLang({
		urlSlugs,
		lang,
	})}`;
