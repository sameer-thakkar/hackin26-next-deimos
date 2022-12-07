/* eslint-disable  react/display-name */
/* Node Dependencies */
import React from 'react';
import dynamic from 'next/dynamic';

/* Constants */
import {
	BANNERS_PLATFORM,
	DIGITAL_EXPERIENCE_CITY_CODE,
	LFC_SLICE_TYPES,
	PAGE_TYPE,
	RECENTLY_VIEWED_ENTITIES,
	SORT_TYPE,
	BANNER_IMAGE_URLS_CITY_PAGE_DESKTOP,
	BANNER_IMAGE_URLS_CITY_PAGE_MOBILE,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

/* Utilities */
import PlatformUtils from 'Utils/platformUtils';
import {
	getApiString,
	getCurrentUrl,
	getLocationObjectFromRouter,
} from 'Utils/urlUtils';
import {
	getCitiesMap,
	getDiscoverableCityCodes,
	getHost,
} from 'Utils/stateUtils';
import { getSanitizedCityName } from 'Utils/gen';
import {
	getCanonicalUrl,
	getMetaDescription,
	getMetaTags,
	getTitle,
} from 'Utils/citiesFeedPage';
import { saveEntitiesToLocalStorage } from 'Utils/cityUtils';
import { getWhitelistedCategoryUrl } from 'Utils/categoryUtils';
import { renderError } from 'Server/errors';
import { redirectTo } from 'Utils/redirectUtils';
import { getPrismicSlicesForEntity } from 'Utils/prismicUtils';
import { getFaqSlicesScriptMeta, getBannerImage } from 'Utils/metaTagUtils';

/* Redux Store/Thunks */
import { fetchProductList } from 'Thunks/productList';
import { fetchBanners } from 'Thunks/banner';
import { changePage } from 'Actions/page';
import { changeCity } from 'Actions/city';
import { fetchCollections } from 'Thunks/collections';
import {
	fetchCategoriesByCityCode,
	fetchCategoryFeed,
} from 'Thunks/categories';
import { fetchNearByCities } from 'Thunks/city';
import { fetchBlogPosts } from 'Thunks/blogs';

/* Components/Containers */
import PageLoader from 'Components/common/pageLoader';
import Error from 'pages/_error';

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

const CityPage = props => {
	const { cityCode, error, statusCode } = props;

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
					searchType: 'city',
				},
			});
		}
	}, [cityCode]);

	if (error) return <Error statusCode={statusCode} />;

	return PlatformUtils.isDesktop() ? (
		<CitiesFeedPageDesktop {...props} />
	) : (
		<CitiesFeedPageMobile {...props} />
	);
};

const getOGimage = ({ store }) => {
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

const getOGImageParams = ({ store, lang, url }) => {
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
		params.imageData = imageData;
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
}) => {
	/* PrePush Server Functions */
	const host = getHost(store.getState());
	const redirectUrl = getWhitelistedCategoryUrl({ host });
	if (redirectUrl) {
		return redirectTo(res, redirectUrl, 301);
	}
	const citiesMap = getCitiesMap(store.getState());
	const cityCode = getApiString(query.city);

	if (!citiesMap?.[cityCode]) {
		return renderError(res, 404);
	}

	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const { city, lang } = query;
	const currentUrlPath = asPath.split('?')[0];
	const currentUrl = req ? getCurrentUrl(req) : window.location.href;
	const apiLang = getApiString(lang);
	const correctLangUrl = citiesMap?.[cityCode]?.urlSlugs?.[apiLang];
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
	await store.dispatch(changePage(PAGE_TYPE.CITY));
	await store.dispatch(changeCity({ cityCode: currentCityCode }));
	await Promise.all([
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
				limit: 20,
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
	]);
	const discoverableCityCodes = getDiscoverableCityCodes(store.getState());
	const {
		slices,
		entityHeadingOverride,
		entitySubtextOverride,
		lfcSuffixOverride,
		wrapInFAQSchema,
	} = await getPrismicSlicesForEntity({ id: `city-${cityCode}`, lang, req });
	const faqSlices = slices?.length
		? slices.filter(
				({ slice_type }) => slice_type === LFC_SLICE_TYPES.FAQ_ROW,
		  )
		: [];
	return {
		params: query,
		cityCode,
		prismicLongFormContent: {
			slices,
			entityHeadingOverride,
			entitySubtextOverride,
			lfcSuffixOverride,
			wrapInFAQSchema,
		},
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
