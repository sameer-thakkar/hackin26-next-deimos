import { renderError } from 'Server/errors';

import {
	getLangAlternateTags,
	isNoIndex,
	removeCategoryDefaultParamsKeys,
} from 'Utils/collectionsUtils';
import { getSanitizedCityName } from 'Utils/gen';
import { getLocalizedSelfCanonicalUrl } from 'Utils/localizationUtils';
import { getBannerImage, getListPageScriptMeta } from 'Utils/metaTagUtils';
import { redirectTo } from 'Utils/redirectUtils';
import {
	getCitiesMap,
	getCurrentCityCode,
	getDeviceType,
	getNearByCityCodes,
	getPersonaByCityAndId,
	getProductListByPersona,
	isBot as isBotFromStateUtils,
} from 'Utils/stateUtils';
import {
	addFilterAndSortingKeys,
	getApiString,
	getCurrentUrl,
	getLocationObjectFromRouter,
	getStringifiedQueryFromObject,
	normalizeUrl,
} from 'Utils/urlUtils';

import { fetchCategoriesByCityCode } from 'Thunks/categories';
import { fetchNearByCities } from 'Thunks/city';
import { fetchCollections } from 'Thunks/collections';
import { fetchCategoriesByPersona, fetchPersonasByCity } from 'Thunks/persona';
import { fetchProductListByPersonaId } from 'Thunks/productList';
import { fetchReviewsByPersona } from 'Thunks/review';
import { changeCity } from 'Actions/city';
import { changePage } from 'Actions/page';

import {
	BANNER_IMAGE_URLS_CITY_PAGE_DESKTOP,
	BANNER_IMAGE_URLS_CITY_PAGE_MOBILE,
	DEVICE_TYPE,
	FILTER_VIEW_PAGE_TYPE,
	NEXT_NEW_PRODUCTS_PAGINATION,
	PAGE_TYPE,
	PERSONA_PAGE_SECTIONS,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

const getPaginationParams = ({ query, id, type }: any) => {
	const { limit, offset, categories, subCategories } = query;
	return getStringifiedQueryFromObject({
		limit,
		offset,
		categories,
		subCategories,
		personaAffinityId: id,
		type,
	});
};

const getOGImage = (store: any, isDesktop: boolean, persona: number) => {
	const state = store.getState();
	const cityCode = getCurrentCityCode(state);

	const imageUrl =
		getPersonaByCityAndId(state, cityCode, persona)?.image?.url ?? isDesktop
			? BANNER_IMAGE_URLS_CITY_PAGE_DESKTOP[0]
			: BANNER_IMAGE_URLS_CITY_PAGE_MOBILE[0];

	return getBannerImage({
		imageUrl,
		width: 768,
		desktopImageHeight: 319,
		mobileImageHeight: 895,
	});
};

const getOGImageParams = ({ store, url, isDesktop, persona, title }: any) => {
	const imageData = getOGImage(store, isDesktop, persona);
	let params = {
		title,
		url,
	};
	if (imageData?.imageUrl) {
		(params as any).imageData = imageData;
	}

	return params;
};

export const getInitialProps = async (ctx: any) => {
	const { store, query, req, res, asPath, pathname, localizedStrings } = ctx;
	const { city, personaId, lang, categories, subCategories, offset, limit } =
		query;

	if (localizedStrings) {
		strings.setContent({
			default: localizedStrings,
		});
	}

	const citiesMap = getCitiesMap(store.getState());
	const cityCode = getApiString(query.city);
	if (!citiesMap?.[cityCode]) {
		return renderError(res, 404);
	}
	const { noIndex: isCurrentCityNoIndex } = citiesMap?.[cityCode] || {};
	const currentCityCode = getSanitizedCityName(city);

	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const { href } = location;
	const currentUrlPath = asPath.split('?')[0];
	const currentUrl = req ? getCurrentUrl(req) : window.location.href;
	const apiLang = getApiString(lang);

	await store.dispatch(fetchPersonasByCity({ city: currentCityCode }));
	const state = store.getState();
	const persona = getPersonaByCityAndId(
		state,
		currentCityCode,
		Number(personaId),
	);
	if (!persona) return renderError(res, 404);
	const { urlSlugs, noIndex, metaTitle, metaDescription } = persona;
	const deviceType = getDeviceType(state);
	const isBot = isBotFromStateUtils(state);
	const correctLangUrl = urlSlugs[apiLang];

	if (correctLangUrl && currentUrlPath !== correctLangUrl) {
		// Normalize URLs by removing trailing slashes for comparison
		const normalizedCurrentPath = encodeURI(
			decodeURI(normalizeUrl(currentUrlPath)),
		);
		const normalizedCorrectUrl = encodeURI(normalizeUrl(correctLangUrl));

		// Only redirect if the normalized URLs are actually different
		if (normalizedCurrentPath !== normalizedCorrectUrl) {
			return redirectTo(res, `${correctLangUrl}${location.search}`, 301);
		}
	}

	const categoryList =
		categories?.split(',').map((c: string) => Number(c)) ?? [];
	const decodedSubCategories = decodeURIComponent(subCategories);

	const subCategoryList =
		decodedSubCategories
			?.split(',')
			.map((c: string) => Number(c))
			.filter(c => !isNaN(c)) || [];

	const newLimit = limit
		? limit
		: isBot
		? 2 * NEXT_NEW_PRODUCTS_PAGINATION
		: NEXT_NEW_PRODUCTS_PAGINATION;

	await Promise.all([
		store.dispatch(changePage(PAGE_TYPE.PERSONA)),
		store.dispatch(changeCity({ cityCode: currentCityCode, context: ctx })),
		store.dispatch(
			fetchProductListByPersonaId({
				city: currentCityCode,
				personaAffinityId: Number(personaId),
				categories: categoryList,
				subCategories: subCategoryList,
				offset,
				limit: newLimit,
			}),
		),
		store.dispatch(
			fetchCategoriesByPersona({
				personaAffinityId: personaId,
				city: currentCityCode,
			}),
		),
		store.dispatch(
			fetchCategoriesByCityCode({ cityCode: currentCityCode, lang }),
		),
		store.dispatch(
			fetchCollections({
				cityCode: currentCityCode,
				personaAffinityId: Number(personaId),
				lang,
				limit: 10,
			}),
		),
		store.dispatch(
			fetchNearByCities({
				cityCode: currentCityCode,
			}),
		),
		store.dispatch(
			fetchReviewsByPersona({
				city: currentCityCode,
				personaAffinityId: Number(personaId),
				limit: 8,
			}),
		),
	]);

	const paginationParams = getPaginationParams({
		query,
		id: personaId,
		type: PERSONA_PAGE_SECTIONS.PRODUCT_CARDS,
	});

	const minimumNumberOfProducts =
		getProductListByPersona(
			store.getState(),
			currentCityCode,
			Number(personaId),
		)?.productIdList?.length ?? 0;

	const isDesktop = deviceType === DEVICE_TYPE.DESKTOP;

	const pageSortingParams = getStringifiedQueryFromObject(
		addFilterAndSortingKeys(query),
	);

	return {
		params: query,
		paginationParams,
		location,
		cityCode,
		personaId: Number(personaId),
		lang,
		isDesktop,
		citiesMap,
		nearByCityCodes: getNearByCityCodes(store.getState()),
		helmetFunctions: {
			title: metaTitle,
			canonicalUrl: getLocalizedSelfCanonicalUrl(lang, href),
			metaDescription: metaDescription,
			openGraphImageParamters: getOGImageParams({
				store,
				title: metaTitle,
				url: currentUrl,
				isDesktop,
				persona: Number(personaId),
			}),
			metaTags: getLangAlternateTags({
				urlSlugs,
				lang,
				queryParamsString: getStringifiedQueryFromObject(
					removeCategoryDefaultParamsKeys(query),
				),
			}),
			currentUrl,
			isNoIndex: isNoIndex({
				isCityNoIndex: isCurrentCityNoIndex,
				noIndexTag: noIndex || minimumNumberOfProducts === 0,
			}),
			scripts: [
				getListPageScriptMeta({
					store,
					params: query,
					pageType: FILTER_VIEW_PAGE_TYPE.PERSONA,
					localizedStrings,
					listPageInfo: persona,
				}),
			],
			pageSortingParams,
		},
	};
};
