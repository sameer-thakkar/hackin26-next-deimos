/* eslint-disable  react/display-name */
/* Node Dependencies */
import React from 'react';
import dynamic from 'next/dynamic';

/* Constants */
import {
	BANNERS_PLATFORM,
	DIGITAL_EXPERIENCE_CITY_CODE,
	PAGE_TYPE,
	RECENTLY_VIEWED_ENTITIES,
	SORT_TYPE,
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

/* Redux Store/Thunks */
import { fetchProductList } from 'Thunks/productList';
import { fetchBanners } from 'Thunks/banner';
import { changePage } from 'Actions/page';
import { changeCity } from 'Actions/city';
import { banners } from 'Reducers/banner';
import { productList } from 'Reducers/productList';
import { productStore, similarProductStore } from 'Reducers/product';
import { injectReducers, withReducers } from 'Store/injectReducers';
import { collectionsStore } from 'Reducers/collections';
import { categoriesStore } from 'Reducers/categories';
import { fetchCollectionsInfoByCityCode } from 'Thunks/collections';
import {
	fetchCategoriesByCityCode,
	fetchCategoryFeed,
} from 'Thunks/categories';
import { fetchNearByCities } from 'Thunks/city';

/* Components/Containers */
import PageLoader from 'Components/common/pageLoader';
import Error from 'pages/_error';
const CitiesFeedPageDesktop = dynamic(
	() => import('Containers/desktop/citiesFeedPageV2'),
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
			saveEntitiesToLocalStorage({
				key: RECENTLY_VIEWED_ENTITIES,
				value: {
					cityCode,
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

CityPage.getInitialProps = async ({
	store,
	query,
	req,
	res,
	asPath,
	pathname,
	localizedStrings,
}) => {
	injectReducers(store, reducers);

	/* PrePush Server Functions */
	const host = getHost(store.getState());
	const redirectUrl = getWhitelistedCategoryUrl({ host });
	if (redirectUrl) {
		return redirectTo(res, redirectUrl, 301);
	}
	const citiesMap = getCitiesMap(store.getState());
	const cityCode = getApiString(query.city);

	if (!citiesMap.get(cityCode)) {
		return renderError(res, 404);
	}

	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const { city, lang } = query;
	const currentUrlPath = asPath.split('?')[0];
	const currentUrl = req ? getCurrentUrl(req) : window.location.href;
	const apiLang = getApiString(lang);
	const correctLangUrl = citiesMap.getIn([cityCode, 'urlSlugs', apiLang]);
	const cityLatitude = citiesMap.getIn([cityCode, 'latitude']);
	const cityLongitude = citiesMap.getIn([cityCode, 'longitude']);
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
			fetchCollectionsInfoByCityCode({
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
	]);
	const discoverableCityCodes = getDiscoverableCityCodes(store.getState());
	return {
		params: query,
		cityCode,
		helmetFunctions: {
			title: getTitle({ store, lang }),
			canonicalUrl: getCanonicalUrl({ store, lang }),
			metaDescription: getMetaDescription({ store, lang }),
			metaTags: getMetaTags({ store }),
			currentUrl,
			isNoIndex: !discoverableCityCodes.includes(currentCityCode),
		},
	};
};

const reducers = {
	banners,
	productList,
	similarProductStore,
	productStore,
	collectionsStore,
	categoriesStore,
};

export default withReducers(CityPage, reducers);
