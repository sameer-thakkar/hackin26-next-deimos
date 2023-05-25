/* eslint-disable  react/display-name */

import React from 'react';
import dynamic from 'next/dynamic';
import Error from 'pages/_error';

import { renderError } from 'Server/errors';

import PageLoader from 'Components/common/pageLoader';

import useCSRLongform from 'Hooks/useCSRLongform';
import {
	getCanonicalUrl,
	getMetaDescription,
	getMetaTags,
	getTitle,
} from 'Utils/citiesFeedPage';
import { getDecodedUrlSlugs, getSanitizedCityName } from 'Utils/gen';
import { saveEntitiesToLocalStorage } from 'Utils/localStorageUtils';
import { getBannerImage, getFaqSlicesScriptMeta } from 'Utils/metaTagUtils';
import PlatformUtils from 'Utils/platformUtils';
import { getPrismicSlicesForEntity } from 'Utils/prismicUtils';
import { redirectTo } from 'Utils/redirectUtils';
import { getCitiesMap, getDiscoverableCityCodes } from 'Utils/stateUtils';
import {
	getApiString,
	getCurrentUrl,
	getLocationObjectFromRouter,
} from 'Utils/urlUtils';

import { fetchBanners } from 'Thunks/banner';
import { fetchBlogPosts } from 'Thunks/blogs';
import {
	fetchCategoriesByCityCode,
	fetchCategoryFeed,
} from 'Thunks/categories';
import { fetchNearByCities } from 'Thunks/city';
import { fetchCollections } from 'Thunks/collections';
import { fetchProductList } from 'Thunks/productList';
import { changeCity } from 'Actions/city';
import { changePage } from 'Actions/page';

import {
	BANNER_IMAGE_URLS_CITY_PAGE_DESKTOP,
	BANNER_IMAGE_URLS_CITY_PAGE_MOBILE,
	BANNERS_PLATFORM,
	DIGITAL_EXPERIENCE_CITY_CODE,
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
		loading: () => <PageLoader />,
	},
);
const CitiesFeedPageMobile = dynamic(
	() => import('Containers/mobile/citiesFeedPage'),
	{
		loading: () => <PageLoader />,
	},
);

const CityPage = (props: any) => {
	const { cityCode, error, statusCode } = props;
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

	React.useEffect(() => {
		if (cityCode !== DIGITAL_EXPERIENCE_CITY_CODE && cityCode) {
			const imageUrl =
				props?.helmetFunctions?.openGraphImageParamters?.imageData
					?.imageUrl;

			saveEntitiesToLocalStorage({
				key: RECENTLY_VIEWED_ENTITIES,
				value: {
					cityCode,
					imageUrl,
					searchType: SEARCH_ENTITY_TYPE.CITY,
					entityType: SEARCH_ENTITY_TYPE.CITY,
				},
			});
		}
	}, [cityCode]);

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

CityPage.getInitialProps = async ({
	store,
	query,
	req,
	res,
	asPath,
	pathname,
	localizedStrings,
}: any) => {
	/* PrePush Server Functions */
	const citiesMap = getCitiesMap(store.getState());
	const cityCode = getApiString(query.city);
	const isServer = !!req;
	if (!citiesMap?.[cityCode]) {
		return renderError(res, 404);
	}

	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const { city, lang } = query;
	const currentUrlPath = asPath.split('?')[0];
	const currentUrl = req ? getCurrentUrl(req) : window.location.href;
	const apiLang = getApiString(lang);
	const correctLangUrl = getDecodedUrlSlugs(
		citiesMap?.[cityCode]?.urlSlugs,
	)?.[apiLang];
	const cityLatitude = citiesMap?.[cityCode]?.latitude;
	const cityLongitude = citiesMap?.[cityCode]?.longitude;
	if (correctLangUrl && currentUrlPath !== correctLangUrl) {
		return redirectTo(res, `${correctLangUrl}${location.search}`, 301);
	}

	/* PreRender Server Functions */
	if (localizedStrings) {
		strings.setContent({
			default: localizedStrings,
		});
	}

	const currentCityCode = getSanitizedCityName(city);
	store.dispatch(changePage(PAGE_TYPE.CITY));
	store.dispatch(changeCity({ cityCode: currentCityCode }));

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
				cityLatitude,
				cityLongitude,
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
			fetchBanners({
				cityCode: currentCityCode,
				params: `platform=${
					PlatformUtils.isDesktop()
						? BANNERS_PLATFORM.DESKTOP
						: BANNERS_PLATFORM.MOBILE
				}`,
			}),
		),
		store.dispatch(fetchBlogPosts({ city: currentCityCode })),
	];

	const prismicLongFormUID = `city-${cityCode}`;
	if (isServer) {
		pagePromisesList.push(
			getPrismicSlicesForEntity({ id: prismicLongFormUID, lang, req }),
		);
	}

	const promiseResponsesList = await Promise.all(pagePromisesList);

	const serverPrismicLongFormContent =
		promiseResponsesList.find(result => !!result?.slices) ?? {};
	const { slices } = serverPrismicLongFormContent;

	const discoverableCityCodes = getDiscoverableCityCodes(store.getState());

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
			isNoIndex: !discoverableCityCodes.includes(currentCityCode),
			scripts: [
				...(faqSlices.length
					? [getFaqSlicesScriptMeta({ slices: faqSlices })]
					: []),
			],
		},
	};
};

export default CityPage;
