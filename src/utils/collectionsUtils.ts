import {
	getCityUrlAsPath,
	getCityUrlHref,
	getGlobalPageUrlAsPath,
	getGlobalPageUrlHref,
} from 'Utils/cityUtils';
import {
	getBlogsByCollectionId,
	getCategoriesInfoByCityCode,
	getCategoriesInfoById,
	getCitiesMap,
	getCityIdByCityCode,
	getCollectionById,
	getCollectionCardById,
	getCollectionCardIdsByCityCode,
	getCurrenciesMap,
	getCurrentPage,
	getFetchingStatus,
	getNearByCityCodes,
	getProductListByCityCode,
	getSandboxID,
	getStarredCategoriesInfoByCityCode,
	getSubCategoriesInfoById,
} from 'Utils/stateUtils';
import { replaceNotAlphaNumbericWithHyphen } from 'Utils/stringUtils';
import {
	getApiString,
	getBaseUrl,
	getSEOLanguageLabel,
	getStringifiedQueryFromObject,
} from 'Utils/urlUtils';

/* Redux */
import { fetchCollectionsInfoById } from 'Thunks/collections';

import {
	ALL_COLLECTIONS,
	ALL_SUB_CATEGORIES,
	CATEGORY_PAGE_DEFAULT_SORTING_PARAMS,
	COLLECTION_PAGE_SECTIONS,
	FILTER_VIEW_PAGE_TYPE,
	GLOBAL_CITY_CODE,
	SEO_INDEXABLE_LANGUAGE_CODES,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import { redirectionInfo } from 'Static/json/collectionToCategoryRedirection';

import { getDecodedUrlSlugs } from './gen';

type OwnPropsType = {
	id?: string;
	cityCode?: string;
	isHeaderDropdown?: boolean;
	isFilters?: boolean;
	subCategoryCarousel?: boolean;
	lang?: string;
	isExperiencePage?: boolean;
	isOnCollectionPage?: boolean;
	primaryCategory?: string | number;
};

export const mapStateToProps = (state: object, ownProps: OwnPropsType) => ({
	collectionsInfo: getCollectionById(state, ownProps.id),
	citiesMap: getCitiesMap(state),
	productListInfo: getProductListByCityCode(state, ownProps.cityCode),
	isFetching: getFetchingStatus(state),
	pageType: getCurrentPage(state),
	blogPosts: getBlogsByCollectionId({ state, collectionId: ownProps.id }),
	nearByCityCodes: getNearByCityCodes(state),
	hsid: getSandboxID(state),
});

export const mapDispatchToProps = dispatch => {
	return {
		onFetchCollectionsInfoById({
			id,
			lang,
			params,
			includeCarouselSections,
			includeUnavailable,
		}) {
			dispatch(
				fetchCollectionsInfoById({
					id,
					lang,
					params,
					...(includeCarouselSections && {
						includeCarouselSections,
					}),
					...(includeUnavailable && { includeUnavailable }),
				}),
			);
		},

		onMountDispatch({
			id,
			lang,
			limit,
			isDistributionPartner,
			includeCarouselSections,
			includeUnavailable,
		}) {
			// Prices Markup works based on h-at, so we need to refresh API call on Client Side.
			// to show markedup prices for Distribution Partner.
			if (isDistributionPartner)
				dispatch(
					fetchCollectionsInfoById({
						id,
						params: null,
						lang,
						limit,
						...(includeCarouselSections && {
							includeCarouselSections,
						}),
						...(includeUnavailable && { includeUnavailable }),
					}),
				);
		},
	};
};

export const thingsToDoProps = (state: object, ownProps: OwnPropsType) => ({
	categoriesAndSubCategoriesInfo: getCategoriesAndSubCategoriesInfo(
		state,
		ownProps,
	),
	starredCategoriesInfo: getStarredCategoriesInfoByCityCode({
		state,
		cityCode: ownProps.cityCode,
	}),
});

export const categoryDropdownProps = (
	state: object,
	ownProps: OwnPropsType,
) => {
	const collectionCardIds = getCollectionCardIdsByCityCode(
		state,
		ownProps.cityCode,
	);
	let collectionInfoByCardIds = [];
	collectionCardIds &&
		collectionCardIds.forEach(id =>
			collectionInfoByCardIds.push(getCollectionCardById(state, id)),
		);
	return {
		categoriesAndSubCategoriesInfo: getCategoriesAndSubCategoriesInfo(
			state,
			ownProps,
		),
		collectionInfoByCardIds,
		citiesMap: getCitiesMap(state),
		currenciesMap: getCurrenciesMap(state),
	};
};

export const getCategoriesAndSubCategoriesInfo = (
	state: any,
	ownProps: OwnPropsType,
) => {
	const {
		cityCode = GLOBAL_CITY_CODE,
		isHeaderDropdown,
		isFilters,
		subCategoryCarousel,
		lang,
	} = ownProps;
	let categoriesByCityCode = getCategoriesInfoByCityCode(state, cityCode);
	const cityId = getCityIdByCityCode(state, cityCode);
	let categoriesAndSubCategoriesInfo = [];

	if (isHeaderDropdown) {
		categoriesAndSubCategoriesInfo.push({
			name:
				cityCode === GLOBAL_CITY_CODE
					? strings.TOP_ATTRACTION.GLOBAL
					: strings.formatString(
							strings.TOP_ATTRACTION.CITY,
							state?.city?.citiesMap?.[cityCode]?.displayName,
					  ),
			id: ALL_COLLECTIONS,
			isCategory: true,
			href: getAllPlacesToVisitHref({ lang }),
			as: getAllPlacesToVisitAsPath({ lang, cityCode }),
		});
	}

	if (isFilters && cityCode && cityCode !== GLOBAL_CITY_CODE) {
		categoriesAndSubCategoriesInfo.push({
			name: strings.CATEGORY_PAGE.ALL,
			id: ALL_COLLECTIONS,
			isCategory: true,
			href: getTourListPageHref({ lang }),
			as: getTourListPageAsPath({ lang, cityCode }),
		});
	}

	categoriesByCityCode &&
		categoriesByCityCode.map(id => {
			const categoryInfoById = getCategoriesInfoById(state, id, cityCode);
			const { name, subCategories, urlSlugs, displayName, heading } =
				categoryInfoById || {};
			const categoryUrlAsPath = getCategoryUrlAsPath({
				urlSlugs,
				lang,
			});
			const categoryUrlHref = getCategoryUrlHref({
				id,
				lang,
				cityId,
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
			if (subCategoryCarousel) {
				categoriesAndSubCategoriesInfo.push({
					name: strings.CATEGORY_PAGE.ALL,
					id: ALL_SUB_CATEGORIES,
					isCategory: false,
					href: categoryUrlHref,
					as: categoryUrlAsPath,
					categoryId: id,
				});
			}
			subCategories?.forEach(subCategory => {
				const subCategoryInfoById = getSubCategoriesInfoById(
					state,
					subCategory,
					cityCode,
				);
				const { name, urlSlugs, displayName, heading } =
					subCategoryInfoById || {};
				const subCategoryUrlAsPath = getSubCategoryUrlAsPath({
					urlSlugs,
					lang,
				});
				const subCategoryUrlHref = getSubCategoryUrlHref({
					id: subCategory,
					lang,
					cityId,
				});
				categoriesAndSubCategoriesInfo.push({
					actualName: name,
					name: displayName || name,
					id: subCategory,
					isCategory: false,
					href: subCategoryUrlHref,
					as: subCategoryUrlAsPath,
					categoryId: id,
					heading,
				});
			});
		});
	return categoriesAndSubCategoriesInfo;
};

export const getSubCategoriesInfoByCategoryId = (
	categoriesAndSubCategoriesInfo,
	selectedCategoryId,
) => {
	let subCategoryInfo = [];
	categoriesAndSubCategoriesInfo.forEach(category => {
		const { categoryId } = category;
		if (categoryId === selectedCategoryId) subCategoryInfo.push(category);
	});
	return subCategoryInfo;
};

export const getCollectionUrlAsPath = ({ urlSlugs, lang = 'en' }) =>
	urlSlugs?.[getApiString(lang) || 'EN'];

export const getCollectionUrlHref = ({ id, lang = 'en' }) =>
	`/[lang]/collection/[id]/?id=${id}&lang=${lang}`;

export const getCategoryUrlAsPath = ({ urlSlugs, lang = 'en' }) =>
	urlSlugs?.[getApiString(lang) || 'EN'];

export const getCategoryUrlHref = ({ id, lang = 'en', cityId }) =>
	`/[lang]/category/[id]/?id=${id}&lang=${lang}&cityId=${cityId}`;

export const getSubCategoryUrlAsPath = ({ urlSlugs, lang = 'en' }) =>
	urlSlugs?.[getApiString(lang) || 'EN'];

export const getSubCategoryUrlHref = ({ id, lang = 'en', cityId }) =>
	`/[lang]/subcategory/[id]/?id=${id}&lang=${lang}&cityId=${cityId}`;

export const getAllPlacesToVisitAsPath = ({ lang, cityCode }) =>
	cityCode &&
	`${
		lang && lang !== 'en' ? `/${lang}` : ''
	}/places-to-visit/${replaceNotAlphaNumbericWithHyphen(
		cityCode?.toLowerCase(),
	)}/`;

export const getAllPlacesToVisitHref = ({ lang }) =>
	`${lang && lang !== 'en' ? '/[lang]' : ''}/places-to-visit/[city]/`;

export const getTourListPageAsPath = ({ lang, cityCode }) =>
	cityCode &&
	`${
		lang && lang !== 'en' ? `/${lang}` : ''
	}/tours/${replaceNotAlphaNumbericWithHyphen(cityCode?.toLowerCase())}/`;

export const getTourListPageHref = ({ lang }) =>
	`${lang && lang !== 'en' ? '/[lang]' : ''}/tours/[city]/`;

export const getSubCategoryCanonicalUrl = ({ urlSlugs, lang }) =>
	`${getBaseUrl()}${getSubCategoryUrlAsPath({
		urlSlugs,
		lang,
	})}`;

export const getCategoryCanonicalUrl = ({ urlSlugs, lang }) =>
	`${getBaseUrl()}${getCategoryUrlAsPath({
		urlSlugs,
		lang,
	})}`;

export const getCollectionCanonicalUrl = ({
	urlSlugs,
	lang,
	supportedLanguages,
}) =>
	`${getBaseUrl()}${getCollectionUrlAsPath({
		urlSlugs,
		lang: supportedLanguages.includes(lang) ? lang : 'en',
	})}`;

export const getTopCollectionCardInfoByCityCode = (state, cityCode) => {
	const collectionIds = getCollectionCardIdsByCityCode(
		state,
		cityCode || GLOBAL_CITY_CODE,
	);
	return (
		collectionIds &&
		collectionIds.length > 0 &&
		collectionIds
			.slice(0, 3)
			.map(collectionId => getCollectionCardById(state, collectionId))
	);
};
export const getQueryParamsFromPath = queryString => {
	let query = {};
	queryString
		.split('?')[1]
		?.split('&')
		.map(param => (query[param.split('=')[0]] = param.split('=')[1]));
	return query;
};
export const isOldQueryParameter = query => {
	const newQueryParamsList = [...CATEGORY_PAGE_DEFAULT_SORTING_PARAMS];

	return Object.keys(query).some(key => !newQueryParamsList.includes(key));
};

export const isNoIndex = ({
	isCityDiscoverable,
	overrideNoIndexForOldQueryParams = false,
	supportedLanguages,
	lang,
}) => {
	if (
		supportedLanguages &&
		!supportedLanguages?.includes(lang?.toUpperCase?.() || 'EN')
	)
		return true;

	return overrideNoIndexForOldQueryParams || !isCityDiscoverable;
};

export const getCityPageCanonicalUrl = ({ urlSlugs, lang }) =>
	`${getBaseUrl()}${getCityUrlAsPath({
		urlSlugs: getDecodedUrlSlugs(urlSlugs),
		lang,
	})}`;

export const getPaginationParams = ({ query, id, type }) => {
	const { limit, offset } = query;
	return getStringifiedQueryFromObject({
		limit,
		offset,
		collectionId: id,
		type,
	});
};

export const getLangAlternateTags = ({
	urlSlugs,
	lang,

	queryParamsString,
	supportedLanguages = SEO_INDEXABLE_LANGUAGE_CODES,
}) => {
	let tags = [];

	// Show alt-lang, only if there's atleast one non english supported language.
	if (supportedLanguages.includes(lang) && supportedLanguages?.length > 1) {
		supportedLanguages.forEach(lang => {
			tags.push({
				rel: 'alternate',
				hreflang: getSEOLanguageLabel(lang),
				href: `${getBaseUrl()}${
					urlSlugs?.[getApiString(lang) || 'EN']
				}${queryParamsString ? '?' + queryParamsString : ''}`,
			});
		});
		tags.push({
			rel: 'alternate',
			hreflang: 'x-default',
			href: `${getBaseUrl()}${urlSlugs?.['EN']}${
				queryParamsString ? '?' + queryParamsString : ''
			}`,
		});
	}
	return tags;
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
	categoryHeading,
	heading,
}) => {
	let linkTexts;
	let linkHrefs;
	let linkUrls;
	const globalPageHref = getGlobalPageUrlHref({ lang });
	const globalPageAsPath = getGlobalPageUrlAsPath({ lang });
	const cityUrlHref = cityDisplayName
		? getCityUrlHref({ lang, cityCode })
		: '';
	const cityUrlAsPath = cityDisplayName
		? getCityUrlAsPath({
				lang,
				urlSlugs: getDecodedUrlSlugs(cityUrlSlugs),
		  })
		: '';
	const categoryUrlHref = categoryId
		? getCategoryUrlHref({
				lang,
				id: categoryId,
				cityId,
		  })
		: null;
	const categoryUrlAsPath = categoryUrlSlugs
		? getCategoryUrlAsPath({
				lang,
				urlSlugs: categoryUrlSlugs,
		  })
		: null;
	switch (pageType) {
		case FILTER_VIEW_PAGE_TYPE.CATEGORY:
			linkTexts = cityDisplayName
				? [
						strings.BREADCRUMB_HOME,
						strings.formatString(
							strings.THINGS_TO_DO_IN_CITY,
							cityDisplayName,
						),
						name,
				  ]
				: [strings.BREADCRUMB_HOME, name];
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
						strings.BREADCRUMB_HOME,
						strings.formatString(
							strings.THINGS_TO_DO_IN_CITY,
							cityDisplayName,
						),
						categoryHeading,
						heading,
				  ]
				: [strings.BREADCRUMB_HOME, categoryDisplayName, name];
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
						strings.BREADCRUMB_HOME,
						strings.formatString(
							strings.THINGS_TO_DO_IN_CITY,
							cityDisplayName,
						),
						strings.formatString(
							strings.TOP_EXPERIENCES_IN_CITY,
							cityDisplayName,
						),
				  ]
				: [strings.BREADCRUMB_HOME, ''];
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
		linkTexts,
		linkUrls,
		linkHrefs,
	};
};

export const getRedirectionCollectionToCategoryInfo = collectionId => {
	let targetDestinationInfo = null;
	redirectionInfo.every(redirectInfo => {
		const { id } = redirectInfo;
		const isIdToRedirection = Number(collectionId) === Number(id);
		targetDestinationInfo = isIdToRedirection ? redirectInfo : null;
		return !isIdToRedirection;
	});
	return targetDestinationInfo;
};

export const removeCategoryDefaultParamsKeys = query => {
	const newQuery = Object.assign({}, query);
	Object.keys(newQuery).forEach(key => {
		if (!CATEGORY_PAGE_DEFAULT_SORTING_PARAMS.includes(key)) {
			delete newQuery[key];
		}
	});
	return newQuery;
};

export const getRedirectedExperienceId = collectionInfo => {
	const { collectionSectionProductMap } = collectionInfo;
	let redirectedTourGroupId = null;
	let carouselIds = [];
	const sectionTourGroupIDs = new Set();

	const headoutPicksIds =
		collectionSectionProductMap[COLLECTION_PAGE_SECTIONS.HEADOUT_PICKS]
			?.tourGroupIds;
	const genericSectionIds =
		collectionSectionProductMap[COLLECTION_PAGE_SECTIONS.COLLECTION]
			?.tourGroupIds;
	const pinnedCardsIds =
		collectionSectionProductMap[COLLECTION_PAGE_SECTIONS.PINNED_CARDS]
			?.tourGroupIds;
	collectionSectionProductMap[COLLECTION_PAGE_SECTIONS.CAROUSEL]?.forEach(
		items => {
			carouselIds = carouselIds.concat(items?.tourGroupIds);
		},
	);

	headoutPicksIds?.forEach(tgid => sectionTourGroupIDs.add(tgid));
	genericSectionIds?.forEach(tgid => sectionTourGroupIDs.add(tgid));
	pinnedCardsIds?.forEach(tgid => sectionTourGroupIDs.add(tgid));
	carouselIds?.forEach(tgid => sectionTourGroupIDs.add(tgid));

	if (sectionTourGroupIDs.size === 1) {
		if (headoutPicksIds.length === 1) {
			redirectedTourGroupId = headoutPicksIds[0];
		} else if (genericSectionIds.length === 1) {
			redirectedTourGroupId = genericSectionIds[0];
		} else if (pinnedCardsIds.length === 1) {
			redirectedTourGroupId = pinnedCardsIds[0];
		} else {
			redirectedTourGroupId = carouselIds[0];
		}
	}
	return redirectedTourGroupId;
};

export const getBreadcrumbsForCollectionPage = ({ collection, city, lang }) => {
	const { displayName } = city;
	const urlSlugs = getDecodedUrlSlugs(city.urlSlugs);
	const {
		displayName: collectionDisplayName,
		cityCode,
		parentCollections,
	} = collection;
	let linkTexts = [
			strings.BREADCRUMB_HOME,
			strings.formatString(strings.THINGS_TO_DO_IN_CITY, displayName),
		],
		linkUrls = [
			getGlobalPageUrlAsPath({ lang }),
			getCityUrlAsPath({ lang, urlSlugs }),
		],
		linkHrefs = [
			getGlobalPageUrlHref({ lang }),
			getCityUrlHref({ lang, cityCode }),
		];
	if (parentCollections?.length > 0) {
		linkTexts = linkTexts.concat(
			parentCollections.map(
				parentCollection => parentCollection?.displayName,
			),
		);
		linkUrls = linkUrls.concat(
			parentCollections.map(parentCollection =>
				parentCollection.active
					? getCollectionUrlAsPath({
							urlSlugs: parentCollection.urlSlugs,
							lang,
					  })
					: '',
			),
		);
		linkHrefs = linkHrefs.concat(
			parentCollections.map(parentCollection =>
				parentCollection.active
					? getCollectionUrlHref({ id: parentCollection.id, lang })
					: '',
			),
		);
	}
	linkTexts.push(collectionDisplayName);
	linkHrefs.push('');
	linkUrls.push('');

	return { linkTexts, linkHrefs, linkUrls };
};

export const shouldShowCollectionRating = (ratingsInfo: {
	averageRating: number;
	ratingsCount: number;
}) => {
	const { averageRating, ratingsCount } = ratingsInfo;
	return averageRating >= 4 && ratingsCount >= 100;
};
