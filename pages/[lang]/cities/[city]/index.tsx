import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import dynamic from 'next/dynamic';
import Error from 'pages/_error';
import type { TCitySection } from 'Zustand/slices/citySections/types';

import { renderError } from 'Server/errors';

import { ComponentRegistry } from 'Containers/mobile/cityPage/componentRegistry';
import { CITY_PAGE_PRE_LOAD_SECTION_COUNT } from 'Containers/mobile/cityPage/constants';

import { BrandLoader } from 'Components/common/brandLoader';

import useCSRLongform from 'Hooks/useCSRLongform';
import {
	getCanonicalUrl,
	getMetaDescription,
	getMetaTags,
	getOGImageParams,
	getTitle,
} from 'Utils/citiesFeedPage';
import { processSectionDataLoading } from 'Utils/cityPageUtils';
import { sendCoralogixLog } from 'Utils/coralogix/log';
import { getApiCurrencyParameter } from 'Utils/fetchUtils';
import { getSanitizedCityName } from 'Utils/gen';
import { saveEntitiesToLocalStorage } from 'Utils/localStorageUtils';
import { getFaqSlicesScriptMeta } from 'Utils/metaTagUtils';
import PlatformUtils from 'Utils/platformUtils';
import { getPrismicSlicesFromApi } from 'Utils/prismicUtils';
import { redirectTo } from 'Utils/redirectUtils';
import {
	getCitiesMap,
	getCurrentCity,
	getCurrentCurrency,
	getCurrentLanguageCode,
	getDeviceType,
	getHost,
} from 'Utils/stateUtils';
import {
	getApiString,
	getCurrentUrl,
	getLocationObjectFromRouter,
	normalizeUrl,
} from 'Utils/urlUtils';

import { fetchCityBanners } from 'Thunks/banner';
import { fetchBlogPosts } from 'Thunks/blogs';
import {
	fetchCategoriesByCityCode,
	fetchCategoryFeed,
} from 'Thunks/categories';
import { fetchNearByCities } from 'Thunks/city';
import { fetchCollections } from 'Thunks/collections';
import { fetchPersonasByCity } from 'Thunks/persona';
import { fetchProductList } from 'Thunks/productList';
import { fetchReviewsByCity } from 'Thunks/review';
import { changeCity } from 'Actions/city';
import { changePage } from 'Actions/page';

import {
	BANNERS_PLATFORM,
	DEVICE_TYPE,
	LFC_SLICE_TYPES,
	LOG_CATEGORIES,
	LOG_LEVELS,
	PAGE_TYPE,
	RECENTLY_VIEWED_ENTITIES,
	SEARCH_ENTITY_TYPE,
	SORT_TYPE,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

const CitiesFeedPageDesktop = dynamic(
	() => import('Containers/desktop/citiesFeedPage'),
	{
		loading: () => <BrandLoader isLoading />,
	},
);
const CityPageMobile = dynamic(() => import('Containers/mobile/cityPage'), {
	loading: () => <BrandLoader isLoading />,
});

const CityPage = (props: any) => {
	const { error, statusCode } = props;
	const { prismicLongFormUID } = props;
	const { serverPrismicLongFormContent, ...pagePropsWithoutLFC } = props;
	const { currentCity, lang } = useSelector(state => ({
		currentCity: getCurrentCity(state),
		lang: getCurrentLanguageCode(state),
	}));

	const prismicLongFormContent = useCSRLongform(
		prismicLongFormUID,
		serverPrismicLongFormContent,
	);
	const componentProps = {
		...pagePropsWithoutLFC,
		prismicLongFormContent,
	};

	useEffect(() => {
		if (currentCity) {
			const { cityCode, imageUrl, displayName, country, urlSlugs } =
				currentCity;
			const countryDisplayName = country?.displayName;

			saveEntitiesToLocalStorage({
				key: RECENTLY_VIEWED_ENTITIES,
				value: {
					cityCode,
					imageUrl,
					searchType: SEARCH_ENTITY_TYPE.CITY,
					entityType: SEARCH_ENTITY_TYPE.CITY,
					displayName,
					cityDisplayName: displayName,
					countryDisplayName,
					cityPagePath: urlSlugs?.[lang ? lang.toUpperCase() : 'EN'],
				},
			});
		}
	}, [currentCity, lang]);

	if (error) return <Error statusCode={statusCode} />;

	return PlatformUtils.isDesktop() ? (
		<CitiesFeedPageDesktop {...componentProps} />
	) : (
		<CityPageMobile {...componentProps} />
	);
};

CityPage.getInitialProps = async (ctx: any) => {
	const { store } = ctx;
	const deviceType = getDeviceType(store.getState());
	if (deviceType === DEVICE_TYPE.DESKTOP) {
		return loadForDesktop(ctx);
	}
	return loadForMobile(ctx);
};

const loadForDesktop = async (ctx: any) => {
	const {
		store,
		query,
		req,
		res,
		asPath,
		pathname,
		localizedStrings,
		isBot,
	} = ctx;
	/* PrePush Server Functions */
	const citiesMap = getCitiesMap(store.getState());
	const cityCode = getApiString(query.city);
	const isServer = !!req;

	if (!citiesMap?.[cityCode]) {
		return renderError(res, 404);
	}

	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const { city, lang, bypassCache = '' } = query;
	const currentUrlPath = asPath.split('?')[0];
	const currentUrl = req ? getCurrentUrl(req) : window.location.href;
	const apiLang = getApiString(lang);
	const correctLangUrl = citiesMap?.[cityCode]?.urlSlugs?.[apiLang];
	const { noIndex } = citiesMap?.[cityCode] || {};
	const deviceType = getDeviceType(store.getState());
	const host = getHost(store.getState());

	if (correctLangUrl && currentUrlPath !== correctLangUrl) {
		const normalizedCurrentPath = encodeURI(
			decodeURI(normalizeUrl(currentUrlPath)),
		);
		const normalizedCorrectUrl = encodeURI(normalizeUrl(correctLangUrl));

		if (normalizedCurrentPath !== normalizedCorrectUrl) {
			return redirectTo(res, `${correctLangUrl}${location.search}`, 301);
		}
	}

	/* PreRender Server Functions */
	if (localizedStrings) {
		strings.setContent({
			default: localizedStrings,
		});
	}

	const currentCityCode = getSanitizedCityName(city);
	store.dispatch(changePage(PAGE_TYPE.CITY));
	store.dispatch(changeCity({ cityCode: currentCityCode, context: ctx }));

	const pagePromisesList = [
		store.dispatch(
			fetchCategoryFeed({
				cityCode: currentCityCode,
				lang,
			}),
		),
		store.dispatch(
			fetchCollections({
				cityCode: currentCityCode,
				lang,
				limit: 10,
			}),
		),
		store.dispatch(
			fetchCategoriesByCityCode({ cityCode: currentCityCode, lang }),
		),
		store.dispatch(
			fetchNearByCities({
				cityCode: currentCityCode,
			}),
		),
		store.dispatch(
			fetchProductList({
				cityCode: currentCityCode,
				params: `sort-type=${SORT_TYPE.RECOMMENDED}`,
				lang,
				req,
			}),
		),
		store.dispatch(
			fetchCityBanners({
				cityCode: currentCityCode,
				bannerPlatform:
					deviceType === DEVICE_TYPE.DESKTOP
						? BANNERS_PLATFORM.DESKTOP
						: BANNERS_PLATFORM.MOBILE,
			}),
		),
		store.dispatch(fetchBlogPosts({ city: currentCityCode })),
		store.dispatch(
			fetchReviewsByCity({
				city: currentCityCode,
				limit: 8,
			}),
		),
		store.dispatch(fetchPersonasByCity({ city: currentCityCode })),
	];

	const prismicLongFormUID = `city-${cityCode}`;
	if (isServer && isBot) {
		pagePromisesList.push(
			getPrismicSlicesFromApi({
				uid: prismicLongFormUID,
				lang,
				bypassCache,
				currentUrl,
			}),
		);
	}

	const promiseResponsesList = await Promise.all(pagePromisesList);

	const serverPrismicLongFormContent =
		promiseResponsesList.find(result => !!result?.slices) ?? {};
	const { slices } = serverPrismicLongFormContent;

	const faqSlices = slices?.length
		? slices.filter(
				({ slice_type }: any) => slice_type === LFC_SLICE_TYPES.FAQ_ROW,
		  )
		: [];

	return {
		params: query,
		cityCode,
		serverPrismicLongFormContent,
		prismicLongFormUID,
		helmetFunctions: {
			title: getTitle({ store, lang, host }),
			canonicalUrl: getCanonicalUrl({ store, lang }),
			metaDescription: getMetaDescription({ store, lang, host }),
			openGraphImageParamters: getOGImageParams({
				store,
				lang,
				url: currentUrl,
				host,
			}),
			metaTags: getMetaTags({ store }),
			currentUrl,
			isNoIndex: noIndex,
			scripts: [
				...(faqSlices.length
					? [getFaqSlicesScriptMeta({ slices: faqSlices })]
					: []),
			],
		},
	};
};

const loadForMobile = async (ctx: any) => {
	const {
		store,
		query,
		req,
		res,
		asPath,
		pathname,
		localizedStrings,
		isBot,
		zStore,
	} = ctx;
	/* PrePush Server Functions */
	const citiesMap = getCitiesMap(store.getState());
	const cityCode = getApiString(query.city);
	const isServer = !!req;
	const currency = getCurrentCurrency(store.getState());
	const currencyParam = getApiCurrencyParameter(store.getState(), currency);

	if (!citiesMap?.[cityCode]) {
		return renderError(res, 404);
	}

	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const { city, lang, bypassCache = '' } = query;
	const currentUrlPath = asPath.split('?')[0];
	const currentUrl = req ? getCurrentUrl(req) : window.location.href;
	const apiLang = getApiString(lang);
	const correctLangUrl = citiesMap?.[cityCode]?.urlSlugs?.[apiLang];
	const { noIndex } = citiesMap?.[cityCode] || {};

	if (correctLangUrl && currentUrlPath !== correctLangUrl) {
		const normalizedCurrentPath = encodeURI(
			decodeURI(normalizeUrl(currentUrlPath)),
		);
		const normalizedCorrectUrl = encodeURI(normalizeUrl(correctLangUrl));

		// Canonical redirect fix for utf8 (Cyrillic etc) slugs
		if (normalizedCurrentPath !== normalizedCorrectUrl) {
			return redirectTo(res, `${correctLangUrl}${location.search}`, 301);
		}
	}

	/* PreRender Server Functions */
	if (localizedStrings) {
		strings.setContent({
			default: localizedStrings,
		});
	}

	const currentCityCode = getSanitizedCityName(city);

	store.dispatch(changePage(PAGE_TYPE.CITY));
	store.dispatch(changeCity({ cityCode: currentCityCode, context: ctx }));

	// === LOAD CITY SECTIONS ===
	try {
		await zStore
			.getState()
			.loadCitySections(
				currentCityCode,
				lang,
				'MOBILE_WEB',
				currencyParam,
			);
	} catch (e) {
		return renderError(res, 500);
	}

	const sections = zStore.getState().citySections[currentCityCode] || [];
	if (!sections.length) {
		return renderError(res, 500);
	}

	// === PROCESS SECTIONS DATA LOADING ===
	const pagePromisesList: Promise<any>[] = [];

	// Determine how many sections to preload (all for bots, limited for users)
	const sectionsToProcess = sections.slice(
		0,
		!isBot ? CITY_PAGE_PRE_LOAD_SECTION_COUNT : sections.length,
	);

	// Process each section and create data loading promises
	sectionsToProcess.forEach((section: TCitySection) => {
		const { type } = section;
		const component = ComponentRegistry[type];

		// Only process sections that have a data loader
		if (!component?.dataLoader) return;

		const dataLoadingPromise = processSectionDataLoading(
			section,
			component,
			currentCityCode,
			lang,
			currency,
			store,
			zStore,
			isBot,
		);

		pagePromisesList.push(dataLoadingPromise);
	});

	// === LOAD PRISMIC LONGFORM CONTENT ===
	let serverPrismicLongFormContent: any = {};
	const prismicLongFormUID = `city-${cityCode}`;
	if (isServer && isBot) {
		pagePromisesList.push(
			getPrismicSlicesFromApi({
				uid: prismicLongFormUID,
				lang,
				bypassCache,
				currentUrl,
			})
				.then(res => {
					serverPrismicLongFormContent = res;
				})
				.catch(e => {
					sendCoralogixLog({
						title: `[City Page] Error fetching Prismic Slices`,
						severity: LOG_LEVELS.ERROR as any,
						methodName: 'CityPage.getInitialProps',
						metaData: e,
						category: LOG_CATEGORIES.API_ERROR,
					});
					return {};
				}),
		);
	}

	// Wait for all section data to load
	await Promise.all(pagePromisesList);

	// Extract FAQ slices for structured data
	const { slices } = serverPrismicLongFormContent;
	const faqSlices =
		slices?.filter(
			({ slice_type }: any) => slice_type === LFC_SLICE_TYPES.FAQ_ROW,
		) || [];

	// === RETURN PAGE PROPS ===
	return {
		params: query,
		cityCode,
		serverPrismicLongFormContent,
		prismicLongFormUID,
		helmetFunctions: {
			title: getTitle({ store, lang }),
			canonicalUrl: getCanonicalUrl({ store, lang }),
			metaDescription: getMetaDescription({ store, lang }),
			openGraphImageParamters: getOGImageParams({
				store,
				lang,
				url: currentUrl,
			}),
			metaTags: getMetaTags({ store }),
			currentUrl,
			isNoIndex: noIndex,
			scripts: [
				...(faqSlices.length
					? [getFaqSlicesScriptMeta({ slices: faqSlices })]
					: []),
			],
		},
	};
};

export default CityPage;
