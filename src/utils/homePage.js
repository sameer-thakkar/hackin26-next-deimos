import Router from 'next/router';
import {
	getAllCategoryIds,
	getCategoryMap,
	getCitiesMap,
	getCurrentCityCode,
	getDiscoverableCityCodes,
	getHost,
	getProductIdListFromState,
	getUser,
} from './stateUtils';
import { getBaseUrl, getSEOLanguageLabel } from './urlUtils';
import {
	ACTIVE_LANGUAGE_CODES,
	BANNER_NON_CITY_KEY,
	BANNERS_PLATFORM,
	PAGE_TYPE,
	SORT_TYPE,
} from 'Constants/constants';
import { changePage } from 'Actions/page';
import { fetchSuperCategoriesAll } from 'Thunks/category';
import { fetchProductList } from 'Thunks/productList';
import { fetchBanners } from 'Thunks/banner';
import PlatformUtils from './platformUtils';
import { trackPageView } from './analytics';
import { getWhitelistedCategoryUrl } from './categoryUtils';

export const getMetaTags = () => {
	const tags = ACTIVE_LANGUAGE_CODES.map(lang => {
		return {
			rel: 'alternate',
			hreflang: getSEOLanguageLabel(lang),
			href: `${getBaseUrl()}${
				lang.toLowerCase() !== 'en' ? `/${lang}` : ``
			}`,
		};
	});
	tags.push({
		rel: 'alternate',
		hreflang: 'x-default',
		href: getBaseUrl(),
	});
	return tags;
};

export const getTitle = () =>
	'Headout: Discover Attractions, Activities & Events In Your City';

export const getCanonicalUrl = ({ params: { lang } }) => {
	const langPrefix = lang && lang.toUpperCase() !== 'EN' ? `/${lang}` : ``;
	return `${getBaseUrl()}${langPrefix}`;
};

export const getMetaDescription = () =>
	'Explore and book the top attractions, sightseeing tours, events ' +
	'and things to do in your city. Get exclusive discounts and ' +
	'priority access with Headout.';

export const sendHomePageViewEvent = () => {
	trackPageView({
		pageType: PAGE_TYPE.HOME,
	});
};

export const mapStateToProps = (state, ownProps) => ({
	cityCodes: getDiscoverableCityCodes(state),
	citiesMap: getCitiesMap(state),
	categoryMap: getCategoryMap(state),
	categoryIds: getAllCategoryIds(state),
	currentCityCode: getCurrentCityCode(state),
	user: getUser(state),
	host: getHost(state),
	trendingProductIds: getProductIdListFromState(state, SORT_TYPE.TRENDING),
	bestSellerProductIds: getProductIdListFromState(
		state,
		SORT_TYPE.POPULARITY,
	),
	paramLang: ownProps.params && ownProps.params.lang,
});

export const mapDispatchToProps = (dispatch, ownProps) => ({
	onMountDispatch() {
		dispatch(changePage(PAGE_TYPE.HOME));
		dispatch(fetchSuperCategoriesAll({ lang: ownProps.params.lang }));
		// TODO: Shouldn't he hardcoded. Moreover the api call should be combined.
		dispatch(
			fetchProductList({
				cityCode: 'DUBAI',
				params: `sort-type=${SORT_TYPE.POPULARITY}`,
				lang: ownProps.params.lang,
			}),
		);
		dispatch(
			fetchProductList({
				cityCode: 'PARIS',
				params: `sort-type=${SORT_TYPE.POPULARITY}`,
				lang: ownProps.params.lang,
			}),
		);
		dispatch(
			fetchProductList({
				cityCode: 'NEW_YORK',
				params: `sort-type=${SORT_TYPE.POPULARITY}`,
				lang: ownProps.params.lang,
			}),
		);
		dispatch(
			fetchProductList({
				cityCode: 'DUBAI',
				params: `sort-type=${SORT_TYPE.TRENDING}`,
				lang: ownProps.params.lang,
			}),
		);
		dispatch(
			fetchProductList({
				cityCode: 'PARIS',
				params: `sort-type=${SORT_TYPE.TRENDING}`,
				lang: ownProps.params.lang,
			}),
		);
		dispatch(
			fetchProductList({
				cityCode: 'NEW_YORK',
				params: `sort-type=${SORT_TYPE.TRENDING}`,
				lang: ownProps.params.lang,
			}),
		);
		dispatch(
			fetchBanners({
				cityCode: BANNER_NON_CITY_KEY,
				params: `platform=${
					PlatformUtils.isDesktop()
						? BANNERS_PLATFORM.DESKTOP
						: BANNERS_PLATFORM.MOBILE
				}`,
			}),
		);
	},
});

export const mergeProps = (stateProps, dispatchProps, ownProps) => {
	const onMountDispatch = () => {
		const { host } = stateProps;
		const redirectUrl = getWhitelistedCategoryUrl({ host });
		if (redirectUrl) {
			Router.replace('/category/[id]', redirectUrl);
		}
		dispatchProps.onMountDispatch();
	};

	const onUpdateDispatch = () => {
		const { host } = stateProps;
		const redirectUrl = getWhitelistedCategoryUrl({ host });
		if (redirectUrl) {
			Router.replace('/category/[id]', redirectUrl);
		}
	};

	return {
		...ownProps,
		...stateProps,
		...dispatchProps,
		onMountDispatch,
		onUpdateDispatch,
	};
};
