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
import { fetchCities } from 'Thunks/city';
import { fetchProductList } from 'Thunks/productList';
import { fetchBanners } from 'Thunks/banner';
import { changePage } from 'Actions/page';
import { changeCity } from 'Actions/city';
import { fetchCityFeed } from 'Thunks/feed';
import { fetchSuperCategoriesAll } from 'Thunks/category';
import { categoryStore, subCategories } from 'Reducers/category';
import { banners } from 'Reducers/banner';
import { productList } from 'Reducers/productList';
import { productStore, similarProductStore } from 'Reducers/product';
import { injectReducers, withReducers } from 'Store/injectReducers';

/* Components/Containers */
import PageLoader from 'Components/common/pageLoader';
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
	const { cityCode } = props;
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
	await store.dispatch(fetchCities());

	const host = getHost(store.getState());

	const redirectUrl = getWhitelistedCategoryUrl({ host });
	if (redirectUrl) {
		redirectTo(res, redirectUrl, 301);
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

	if (correctLangUrl && currentUrlPath !== correctLangUrl) {
		redirectTo(res, `${correctLangUrl}${location.search}`);
	}
	/* PreRender Server Functions */

	if (localizedStrings) {
		strings.setContent({
			default: localizedStrings,
		});
	}

	const currentCityCode = getSanitizedCityName(city);
	await store.dispatch(changePage(PAGE_TYPE.CITY_PAGE));
	await store.dispatch(changeCity({ cityCode: currentCityCode }));
	await Promise.all([
		store.dispatch(fetchCities()),
		store.dispatch(
			fetchCityFeed({
				cityCode: currentCityCode,
				depth: 1,
				lang,
			}),
		),
	]);
	if (PlatformUtils.isDesktop()) {
		await Promise.all([
			store.dispatch(fetchSuperCategoriesAll({ lang })),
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
					params: `platform=${BANNERS_PLATFORM.DESKTOP}`,
				}),
			),
		]);
	} else {
		await Promise.all([
			store.dispatch(
				fetchProductList({
					cityCode: currentCityCode,
					params: `sort-type=${SORT_TYPE.TRENDING}`,
					lang,
				}),
			),
			store.dispatch(
				fetchProductList({
					cityCode: currentCityCode,
					params: `sort-type=${SORT_TYPE.POPULARITY}`,
					lang,
				}),
			),
			store.dispatch(
				fetchBanners({
					cityCode: currentCityCode,
					params: `platform=${BANNERS_PLATFORM.MOBILE}`,
				}),
			),
		]);
	}
	const discoverableCityCodes = getDiscoverableCityCodes(store.getState());
	return {
		params: query,
		cityCode,
		helmetFunctions: {
			title: getTitle({ store }),
			canonicalUrl: getCanonicalUrl({ store, params: query }),
			metaDescription: getMetaDescription({ store }),
			metaTags: getMetaTags({ params: query, store }),
			currentUrl,
			isNoIndex: !discoverableCityCodes.includes(currentCityCode),
		},
	};
};

const reducers = {
	banners,
	productList,
	similarProductStore,
	subCategories,
	categoryStore,
	productStore,
};

export default withReducers(CityPage, reducers);
