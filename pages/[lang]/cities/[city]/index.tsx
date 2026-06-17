import { useEffect } from 'react';
import dynamic from 'next/dynamic';
import {
	getAppCommonPageProps,
	getCommonProps,
	initServerContext,
	loadCommonData,
} from 'Lib/commonServerContext';
import {
	getCitiesMap as getZCitiesMap,
	getCurrentCity as getZCurrentCity,
} from 'Zustand/slices/cities/utils';
import type { TCitySection } from 'Zustand/slices/citySections/types';
import { useZStore } from 'Zustand/ZustandProvider';

import withPageError from 'HOC/withPageError';

import { ComponentRegistry } from 'Containers/mobile/cityPage/componentRegistry';
import { CITY_PAGE_PRE_LOAD_SECTION_COUNT } from 'Containers/mobile/cityPage/constants';

import { BrandLoader } from 'Components/common/brandLoader';

import { useAppSelector } from 'Hooks/useAppSelector';
import useCSRLongform from 'Hooks/useCSRLongform';
import { findBlock } from 'Utils/blockUtils';
import {
	getCanonicalUrl,
	getMetaDescription,
	getMetaTags,
	getOGImageParams,
	getTitle,
} from 'Utils/citiesFeedPage';
import { processSectionDataLoading } from 'Utils/cityPageUtils';
import { validateCitySlug } from 'Utils/cityUtils';
import { sendCoralogixLog } from 'Utils/coralogix/log';
import { getApiCurrencyParameter } from 'Utils/fetchUtils';
import { getSanitizedCityName } from 'Utils/gen';
import { isExternalWhitelabel } from 'Utils/hostUtils';
import { saveEntitiesToLocalStorage } from 'Utils/localStorageUtils';
import { getFaqSlicesScriptMeta } from 'Utils/metaTagUtils';
import { getPayloadLongFormContent } from 'Utils/payloadUtils';
import PlatformUtils from 'Utils/platformUtils';
import {
	getCurrentCurrency,
	getCurrentLanguageCode,
	getDeviceType,
	getHost,
} from 'Utils/stateUtils';
import { getApiString, getCurrentUrl } from 'Utils/urlUtils';
import { getZState } from 'Utils/zustandUtils';

import { wrapper } from 'Store/configureStore';
import { fetchCityBanners } from 'Thunks/banner';
import { fetchBlogPosts } from 'Thunks/blogs';
import {
	fetchCategoriesByCityCode,
	fetchCategoryFeed,
} from 'Thunks/categories';
import { fetchCollections } from 'Thunks/collections';
import { fetchPersonasByCity } from 'Thunks/persona';
import {
	fetchProductCardsByCityCode,
	fetchProductList,
} from 'Thunks/productList';
import { fetchReviewsByCity } from 'Thunks/review';
import { changePage } from 'Actions/page';

import {
	BANNERS_PLATFORM,
	CITY_FILTER_TYPE,
	DEVICE_TYPE,
	LOG_CATEGORIES,
	LOG_LEVELS,
	PAGE_TYPE,
	RECENTLY_VIEWED_ENTITIES,
	SEARCH_ENTITY_TYPE,
	SORT_MODE_KEY,
	SORT_TYPE,
} from 'Constants/constants';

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
	const { payloadLongFormUID } = props;
	const { serverPayloadLongFormContent, ...pagePropsWithoutLFC } = props;
	const currentCity = useZStore(getZCurrentCity);
	const lang = useAppSelector(getCurrentLanguageCode);

	const payloadLongFormContent = useCSRLongform(
		payloadLongFormUID,
		serverPayloadLongFormContent,
	);
	const componentProps = {
		...pagePropsWithoutLFC,
		payloadLongFormContent,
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

	return PlatformUtils.isDesktop() ? (
		<CitiesFeedPageDesktop {...componentProps} />
	) : (
		<CityPageMobile {...componentProps} />
	);
};

const loadForDesktop = async ({
	store,
	zStore,
	query,
	req,
	res,
	asPath,
	pathname,
	isBot,
	lang,
}: any) => {
	const cityCode = getApiString(query.city);
	let zustandState = getZState(zStore);
	const hydratedCitiesMap = getZCitiesMap(zustandState);

	if (!hydratedCitiesMap?.[cityCode]) {
		return { notFound: true as const };
	}

	const { city } = query;
	const currentUrl = getCurrentUrl(req);
	const { noIndex } = hydratedCitiesMap?.[cityCode] || {};
	const deviceType = getDeviceType(store.getState());
	const host = getHost(store.getState());

	const slugRedirect = validateCitySlug({
		cityCode,
		citiesMap: hydratedCitiesMap,
		asPath,
		lang,
	});
	if (slugRedirect) return slugRedirect;

	const currentCityCode = getSanitizedCityName(city);
	const { changeCity, loadNearByCitiesByCity } = zustandState ?? {};
	const pagePromisesList = [
		Promise.resolve(
			changeCity?.({
				cityCode: currentCityCode,
				context: { query, req, res, asPath, pathname },
				language: lang,
				loadDetail: false,
			}),
		),
		store.dispatch(changePage(PAGE_TYPE.CITY)),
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
		Promise.resolve(
			loadNearByCitiesByCity?.({
				cityCode: currentCityCode,
				language: lang,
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

	const payloadLongFormUID = `city-${cityCode}`;
	if (isBot && !isExternalWhitelabel({ host })) {
		pagePromisesList.push(
			getPayloadLongFormContent({
				uid: payloadLongFormUID,
				draft: false,
				lang,
			}),
			store.dispatch(
				fetchProductCardsByCityCode({
					cityCode: currentCityCode,
					sortType: SORT_MODE_KEY.POPULARITY,
					filterType: CITY_FILTER_TYPE.COMBOS,
					limit: 10,
				}),
			),
			store.dispatch(
				fetchProductCardsByCityCode({
					cityCode: currentCityCode,
					sortType: SORT_MODE_KEY.POPULARITY,
					filterType: CITY_FILTER_TYPE.CITY_TOP_OFFERS,
					limit: 6,
				}),
			),
		);
	}

	const promiseResponsesList = await Promise.all(pagePromisesList);

	const serverPayloadLongFormContent =
		promiseResponsesList.find(result => !!result?.payloadData) ?? {};

	const { payloadData } = serverPayloadLongFormContent;
	const payloadBlocks = payloadData?.data?.content?.blocks;
	const faqBlocks = findBlock({
		payloadBlocks,
		targetBlock: 'accordion',
	});

	return {
		props: {
			params: query,
			cityCode,
			serverPayloadLongFormContent,
			payloadLongFormUID,
			helmetFunctions: {
				title: getTitle({ zStore, lang, host }),
				canonicalUrl: getCanonicalUrl({ zStore, lang }),
				metaDescription: getMetaDescription({ zStore, lang, host }),
				openGraphImageParamters: getOGImageParams({
					zStore,
					lang,
					url: currentUrl,
					host,
				}),
				metaTags: getMetaTags({ zStore }),
				currentUrl,
				isNoIndex: noIndex,
				scripts: [
					...(faqBlocks?.length
						? [getFaqSlicesScriptMeta(faqBlocks)]
						: []),
				],
			},
		},
	};
};

const loadForMobile = async ({
	store,
	query,
	req,
	res,
	asPath,
	pathname,
	isBot,
	zStore,
	lang,
}: any) => {
	const cityCode = getApiString(query.city);
	const currency = getCurrentCurrency(store.getState());
	const currencyParam = getApiCurrencyParameter(store.getState(), currency);
	let zustandState = getZState(zStore);
	const hydratedCitiesMap = getZCitiesMap(zustandState);

	if (!hydratedCitiesMap?.[cityCode]) {
		return { notFound: true as const };
	}

	const { city } = query;
	const currentUrl = getCurrentUrl(req);
	const { noIndex } = hydratedCitiesMap?.[cityCode] || {};

	const slugRedirect = validateCitySlug({
		cityCode,
		citiesMap: hydratedCitiesMap,
		asPath,
		lang,
	});
	if (slugRedirect) return slugRedirect;

	const currentCityCode = getSanitizedCityName(city);
	const { changeCity, loadCitySections } = zustandState ?? {};

	// === LOAD CITY SECTIONS ===
	try {
		await Promise.all([
			store.dispatch(changePage(PAGE_TYPE.CITY)),
			Promise.resolve(
				changeCity?.({
					cityCode: currentCityCode,
					context: { query, req, res, asPath, pathname },
					language: lang,
					loadDetail: false,
				}),
			),
			Promise.resolve(
				loadCitySections?.(
					currentCityCode,
					lang,
					'MOBILE_WEB',
					currencyParam,
				),
			),
		]);
	} catch (e: any) {
		sendCoralogixLog({
			title: '[CityPage] loadForMobile city sections fetch failed',
			severity: LOG_LEVELS.ERROR as any,
			methodName: 'loadForMobile',
			metaData: {
				cityCode: currentCityCode,
				lang,
				error: e?.message || e,
			},
			category: LOG_CATEGORIES.API_ERROR,
		});
		throw e;
	}

	zustandState = getZState(zStore);
	const sections = zustandState?.citySections[currentCityCode] || [];
	if (!sections?.length) {
		return { notFound: true as const };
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

	// === LOAD PAYLOAD LONGFORM CONTENT ===
	let serverPayloadLongFormContent: any = {};
	const payloadLongFormUID = `city-${cityCode}`;
	const host = getHost(store.getState());
	if (isBot && !isExternalWhitelabel({ host })) {
		pagePromisesList.push(
			getPayloadLongFormContent({
				uid: payloadLongFormUID,
				draft: false,
				lang,
			})
				.then(result => {
					serverPayloadLongFormContent = result;
				})
				.catch(e => {
					sendCoralogixLog({
						title: `[City Page] Error fetching Payload Slices`,
						severity: LOG_LEVELS.ERROR as any,
						methodName: 'CityPage.getServerSideProps',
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
	const { payloadData } = serverPayloadLongFormContent;
	const payloadBlocks = payloadData?.data?.content?.blocks;
	const faqBlocks = findBlock({
		payloadBlocks,
		targetBlock: 'accordion',
	});

	// === RETURN PAGE PROPS ===
	return {
		props: {
			params: query,
			cityCode,
			serverPayloadLongFormContent,
			payloadLongFormUID,
			helmetFunctions: {
				title: getTitle({ zStore, lang }),
				canonicalUrl: getCanonicalUrl({ zStore, lang }),
				metaDescription: getMetaDescription({ zStore, lang }),
				openGraphImageParamters: getOGImageParams({
					zStore,
					lang,
					url: currentUrl,
				}),
				metaTags: getMetaTags({ zStore }),
				currentUrl,
				isNoIndex: noIndex,
				scripts: [
					...(faqBlocks?.length
						? [getFaqSlicesScriptMeta(faqBlocks)]
						: []),
				],
			},
		},
	};
};

export const getServerSideProps = wrapper.getServerSideProps(
	store => async (ctx: any) => {
		const context = initServerContext(ctx, store);
		const commonDataPromise = loadCommonData(context, store, {
			skipCookieCityHydration: true,
		});
		const { query, req, res } = ctx;
		const asPath = context.asPath;
		const pathname = context.pathname;
		const contextZStore = context.zStore;
		const cityCodeFromPath = getApiString(query.city);
		// context.lang resolves query.lang → cookieLang → 'en', so downstream
		// dispatches never receive an undefined language.
		const lang = context.lang;

		// City detail is independent of common bootstrap; start it early to reduce
		// wall-clock before the desktop/mobile loader's first city-map check.
		const preloadedCityDetailPromise = cityCodeFromPath
			? Promise.resolve(
					contextZStore.getState().loadCityDetail?.({
						cityCode: cityCodeFromPath,
						language: lang,
					}),
			  )
			: Promise.resolve();

		await Promise.all([commonDataPromise, preloadedCityDetailPromise]);
		const common = getCommonProps(context);
		const zStore = common.zStore;
		const isBot = common.isBot;

		const deviceType = common.deviceType;
		let result;
		try {
			if (deviceType === DEVICE_TYPE.DESKTOP) {
				result = await loadForDesktop({
					store,
					zStore,
					query,
					req,
					res,
					asPath,
					pathname,
					isBot,
					lang,
				});
			} else {
				result = await loadForMobile({
					store,
					zStore,
					query,
					req,
					res,
					asPath,
					pathname,
					isBot,
					lang,
				});
			}
		} catch (error: any) {
			sendCoralogixLog({
				title: '[CityPage] loadForDesktop/loadForMobile failed',
				severity: LOG_LEVELS.ERROR as any,
				methodName: 'getServerSideProps',
				metaData: {
					city: query.city,
					deviceType,
					error: error?.message || error,
					status: error?.status || error?.statusCode || 500,
				},
				category: LOG_CATEGORIES.API_ERROR,
			});
			ctx.res.statusCode = error?.status || error?.statusCode || 500;
			return {
				props: {
					...getAppCommonPageProps(common),
					statusCode: ctx.res.statusCode,
				},
			};
		}
		if (result && 'props' in result) {
			return {
				props: { ...result.props, ...getAppCommonPageProps(common) },
			};
		}
		return result;
	},
);

export default withPageError(CityPage);
