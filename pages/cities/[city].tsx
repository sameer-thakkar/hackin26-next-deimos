import React, { useEffect } from 'react';
import { useSelector } from 'react-redux';
import dynamic from 'next/dynamic';
import Error from 'pages/_error';

import { renderError } from 'Server/errors';

import { BrandLoader } from 'Components/common/brandLoader';

import useCSRLongform from 'Hooks/useCSRLongform';
import {
	getCanonicalUrl,
	getMetaDescription,
	getMetaTags,
	getTitle,
} from 'Utils/citiesFeedPage';
import { getSanitizedCityName } from 'Utils/gen';
import { saveEntitiesToLocalStorage } from 'Utils/localStorageUtils';
import { getBannerImage, getFaqSlicesScriptMeta } from 'Utils/metaTagUtils';
import PlatformUtils from 'Utils/platformUtils';
import { getPrismicSlicesFromApi } from 'Utils/prismicUtils';
import { redirectTo } from 'Utils/redirectUtils';
import {
	getCitiesMap,
	getCurrentCity,
	getCurrentLanguageCode,
	getDeviceType,
	getHost,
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
import { fetchProductList } from 'Thunks/productList';
import { fetchReviewsByCity } from 'Thunks/review';
import { changeCity } from 'Actions/city';
import { changePage } from 'Actions/page';

import {
	BANNER_IMAGE_URLS_CITY_PAGE_DESKTOP,
	BANNER_IMAGE_URLS_CITY_PAGE_MOBILE,
	BANNERS_PLATFORM,
	DEVICE_TYPE,
	LFC_SLICE_TYPES,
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
const CitiesFeedPageMobile = dynamic(
	() => import('Containers/mobile/citiesFeedPage'),
	{
		loading: () => <BrandLoader isLoading />,
	},
);

const CityPage = (props: any) => {
	const { error, statusCode } = props;
	const { currentCity, lang } = useSelector(state => ({
		currentCity: getCurrentCity(state),
		lang: getCurrentLanguageCode(state),
	}));
	const { prismicLongFormUID } = props;
	const { serverPrismicLongFormContent, ...pagePropsWithoutLFC } = props;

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
		<CitiesFeedPageMobile {...componentProps} />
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

const getOGImageParams = ({ store, lang, url, host }: any) => {
	const imageData = getOGimage({ store });
	const title = getTitle({
		store,
		lang,
		host,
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
	const host = getHost(store.getState());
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

	const prismicLongFormUID = `city-${cityCode}`;
	if (isServer && isBot) {
		pagePromisesList.push(
			getPrismicSlicesFromApi({
				uid: prismicLongFormUID,
				lang,
				bypassCache,
				state: store.getState(),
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

export default CityPage;
