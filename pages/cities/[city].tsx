import React, { useEffect } from 'react';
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
	getCurrentCityCode as getZCurrentCityCode,
} from 'Zustand/slices/cities/utils';
import { useZStore } from 'Zustand/ZustandProvider';

import { DEFAULT_LANGUAGE } from '@headout/espeon/constants/localisation';

import withPageError from 'HOC/withPageError';

import { BrandLoader } from 'Components/common/brandLoader';

import { useAppSelector } from 'Hooks/useAppSelector';
import useCSRLongform from 'Hooks/useCSRLongform';
import { findBlock } from 'Utils/blockUtils';
import {
	getCanonicalUrl,
	getMetaDescription,
	getMetaTags,
	getTitle,
} from 'Utils/citiesFeedPage';
import { getSanitizedCityName } from 'Utils/gen';
import { isExternalWhitelabel } from 'Utils/hostUtils';
import { saveEntitiesToLocalStorage } from 'Utils/localStorageUtils';
import { getBannerImage, getFaqSlicesScriptMeta } from 'Utils/metaTagUtils';
import { getPayloadLongFormContent } from 'Utils/payloadUtils';
import PlatformUtils from 'Utils/platformUtils';
import { getCurrentLanguageCode, getHost } from 'Utils/stateUtils';
import {
	getApiString,
	getCurrentUrl,
	getLocationObjectFromRouter,
	normalizeUrl,
} from 'Utils/urlUtils';

import { wrapper } from 'Store/configureStore';
import { fetchCityBanners } from 'Thunks/banner';
import { fetchBlogPosts } from 'Thunks/blogs';
import {
	fetchCategoriesByCityCode,
	fetchCategoryFeed,
} from 'Thunks/categories';
import { fetchCollections } from 'Thunks/collections';
import {
	fetchProductCardsByCityCode,
	fetchProductList,
} from 'Thunks/productList';
import { fetchReviewsByCity } from 'Thunks/review';
import { changePage } from 'Actions/page';

import {
	BANNER_IMAGE_URLS_CITY_PAGE_DESKTOP,
	BANNER_IMAGE_URLS_CITY_PAGE_MOBILE,
	BANNERS_PLATFORM,
	CITY_FILTER_TYPE,
	DEVICE_TYPE,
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
	const currentCity = useZStore(getZCurrentCity);
	const lang = useAppSelector(getCurrentLanguageCode);
	const { payloadLongFormUID } = props;
	const { serverPayloadLongFormContent, ...pagePropsWithoutLFC } = props;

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
			const { cityCode, imageURL, displayName, country, urlSlugs } =
				currentCity;
			const countryDisplayName = country?.displayName;

			saveEntitiesToLocalStorage({
				key: RECENTLY_VIEWED_ENTITIES,
				value: {
					cityCode,
					imageUrl: imageURL,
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

const getOGimage = ({ store, zStore, deviceType }: any) => {
	const state = store.getState();
	const cityCode = zStore?.getState
		? getZCurrentCityCode(zStore.getState())
		: null;
	const isDesktop = deviceType === DEVICE_TYPE.DESKTOP;
	const platform = isDesktop
		? BANNERS_PLATFORM.DESKTOP
		: BANNERS_PLATFORM.MOBILE;

	let imageUrl;

	const banners = cityCode
		? state?.banners?.[cityCode]?.[`platform=${platform}`]?.bannersList
		: undefined;
	if (banners?.length) imageUrl = banners[0].imageUrl;

	if (!imageUrl) {
		imageUrl = isDesktop
			? BANNER_IMAGE_URLS_CITY_PAGE_DESKTOP[0]
			: BANNER_IMAGE_URLS_CITY_PAGE_MOBILE[0];
	}

	return getBannerImage({
		imageUrl,
		width: 768,
		desktopImageHeight: 319,
		mobileImageHeight: 895,
	});
};

const getOGImageParams = ({ store, zStore, lang, url, deviceType }: any) => {
	const imageData = getOGimage({ store, zStore, deviceType });
	const title = getTitle({
		zStore,
		lang,
	});
	let params = {
		title,
		url,
	};
	if (imageData?.imageUrl) {
		(params as any).imageData = imageData;
	}

	return params;
};

export const getServerSideProps = wrapper.getServerSideProps(
	store => async (ctx: any) => {
		const context = initServerContext(ctx, store);
		const { zStore } = context;
		const deviceType = context.deviceType;
		const isBot = context.isUABot;
		const { query, req } = ctx;
		const asPath = context.asPath;
		const pathname = context.pathname;

		/* PrePush Server Functions */
		const cityCode = getApiString(query.city);

		const location = getLocationObjectFromRouter(query, pathname, asPath);
		const { city } = query;
		// `/cities/[city]` has no [lang] path segment, so query.lang is undefined.
		// context.lang resolves query.lang → cookieLang → 'en'.
		const lang = context.lang;
		const currentUrlPath = asPath.split('?')[0];
		const currentUrl = getCurrentUrl(req);
		const apiLang = getApiString(lang) || getApiString(DEFAULT_LANGUAGE);

		const currentCityCode = getSanitizedCityName(city);
		const payloadLongFormUID = `city-${cityCode}`;
		const host = getHost(store.getState());

		await loadCommonData(context, store, {
			skipCookieCityHydration: true,
		});

		const pagePromisesList: Promise<unknown>[] = [
			zStore?.getState?.()?.changeCity?.({
				cityCode,
				context: ctx,
				language: lang,
			}),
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
				zStore?.getState?.()?.loadNearByCitiesByCity?.({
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
			store.dispatch(fetchReviewsByCity({ city: currentCityCode })),
		];

		if (isBot && !isExternalWhitelabel({ host })) {
			pagePromisesList.push(
				getPayloadLongFormContent({
					uid: payloadLongFormUID,
					draft: false,
					lang: lang as any,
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

		const common = getCommonProps(context);

		const hydratedCitiesMap = zStore?.getState
			? getZCitiesMap(zStore.getState())
			: undefined;
		if (!hydratedCitiesMap?.[cityCode]) {
			return { notFound: true };
		}

		const correctLangUrl =
			hydratedCitiesMap?.[cityCode]?.urlSlugs?.[apiLang];
		const { noIndex } = hydratedCitiesMap?.[cityCode] || {};

		if (correctLangUrl && currentUrlPath !== correctLangUrl) {
			const normalizedCurrentPath = normalizeUrl(currentUrlPath);
			const normalizedCorrectUrl = normalizeUrl(correctLangUrl);

			if (normalizedCurrentPath !== normalizedCorrectUrl) {
				return {
					redirect: {
						destination: `${correctLangUrl}${location.search}`,
						permanent: true,
					},
				};
			}
		}

		const serverPayloadLongFormContent: Record<string, any> =
			(promiseResponsesList as Array<Record<string, any>>).find(
				result => !!result?.payloadData,
			) ?? {};
		const { payloadData } = serverPayloadLongFormContent;
		const payloadBlocks = payloadData?.data?.content?.blocks;

		const faqBlocks = findBlock({
			payloadBlocks,
			targetBlock: 'accordion',
		});

		return {
			props: {
				...getAppCommonPageProps(common),
				params: query,
				cityCode,
				serverPayloadLongFormContent,
				payloadLongFormUID,
				helmetFunctions: {
					title: getTitle({ zStore, lang }),
					canonicalUrl: getCanonicalUrl({ zStore, lang }),
					metaDescription: getMetaDescription({ zStore, lang }),
					openGraphImageParamters: getOGImageParams({
						store,
						zStore,
						lang,
						url: currentUrl,
						deviceType,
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
	},
);

export default withPageError(CityPage);
