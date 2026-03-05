import React, { useEffect } from 'react';
import { useSelector } from 'react-redux';
import dynamic from 'next/dynamic';

import { renderError } from 'Server/errors';

import withPageError from 'HOC/withPageError';

import { BrandLoader } from 'Components/common/brandLoader';

import useCSRLongform from 'Hooks/useCSRLongform';
import { findBlock } from 'Utils/blockUtils';
import {
	getCanonicalUrl,
	getMetaDescription,
	getMetaTags,
	getTitle,
} from 'Utils/citiesFeedPage';
import { getSanitizedCityName } from 'Utils/gen';
import { saveEntitiesToLocalStorage } from 'Utils/localStorageUtils';
import { getBannerImage, getFaqSlicesScriptMeta } from 'Utils/metaTagUtils';
import { getPayloadLongFormContent } from 'Utils/payloadUtils';
import PlatformUtils from 'Utils/platformUtils';
import { redirectTo } from 'Utils/redirectUtils';
import {
	getCitiesMap,
	getCurrentCity,
	getCurrentLanguageCode,
	getDeviceType,
	isBot as checkIfBot,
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
import {
	fetchProductCardsByCityCode,
	fetchProductList,
} from 'Thunks/productList';
import { fetchReviewsByCity } from 'Thunks/review';
import { changeCity } from 'Actions/city';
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
	const { currentCity, lang } = useSelector(state => ({
		currentCity: getCurrentCity(state),
		lang: getCurrentLanguageCode(state),
	}));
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

const getOGimage = ({ store }: any) => {
	const state = store.getState();
	const cityCode = state?.city?.currentCityCode;
	const isDesktop = PlatformUtils.isDesktop();
	const platform = isDesktop
		? BANNERS_PLATFORM.DESKTOP
		: BANNERS_PLATFORM.MOBILE;

	let imageUrl;

	const banners =
		state?.banners?.[cityCode]?.[`platform=${platform}`]?.bannersList;
	if (banners?.length) imageUrl = banners[0].imageUrl;

	if (!imageUrl) {
		const isDesktop = PlatformUtils.isDesktop();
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

const getOGImageParams = ({ store, lang, url }: any) => {
	const imageData = getOGimage({ store });
	const title = getTitle({
		store,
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

CityPage.getInitialProps = async (ctx: any) => {
	const { store, query, req, res, pathname, asPath, localizedStrings } = ctx;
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
	const correctLangUrl = citiesMap?.[cityCode]?.urlSlugs?.[apiLang || 'EN'];
	const { noIndex } = citiesMap?.[cityCode] || {};
	const deviceType = getDeviceType(store.getState());
	const isBot = checkIfBot(store.getState());

	if (correctLangUrl && currentUrlPath !== correctLangUrl) {
		const normalizedCurrentPath = normalizeUrl(currentUrlPath);
		const normalizedCorrectUrl = normalizeUrl(correctLangUrl);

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
	const pagePromisesList = [
		store.dispatch(changePage(PAGE_TYPE.CITY)),
		store.dispatch(changeCity({ cityCode: currentCityCode, context: ctx })),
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
		store.dispatch(fetchReviewsByCity({ city: currentCityCode })),
	];

	const payloadLongFormUID = `city-${cityCode}`;
	if (isServer && isBot) {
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
		params: query,
		cityCode,
		serverPayloadLongFormContent,
		payloadLongFormUID,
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
				...(faqBlocks?.length
					? [getFaqSlicesScriptMeta(faqBlocks)]
					: []),
			],
		},
	};
};

export default withPageError(CityPage);
