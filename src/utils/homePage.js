import Router from 'next/router';
import { getWhitelistedCategoryUrl } from 'Utils/hostUtils';
import StateUtils from 'Utils/stateUtils';
import { getBaseUrl } from 'Utils/urlUtils';

import {
	ACTIVE_LANGUAGE_CODES,
	BANNER_NON_CITY_KEY,
	BANNERS_PLATFORM,
	PAGE_TYPES,
	SORT_TYPE,
} from 'Constants/constants';
import { changePage } from 'Actions/page';
import { fetchSuperCategoriesAll } from 'Thunks/category';
import { fetchProductList } from 'Thunks/productList';
import { fetchBanners } from 'Thunks/banner';
import PlatformUtils from 'Utils/platformUtils';
import Analytics from 'Utils/analytics';

const getMetaTags = () => {
	const tags = ACTIVE_LANGUAGE_CODES.map(lang => {
		return {
			rel: 'alternate',
			hreflang: lang.toLowerCase(),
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

const getTitle = () =>
	'Headout: Discover Attractions, Activities & Events In Your City';

const getCanonicalUrl = ({ params: { lang } }) => {
	const langPrefix = lang && lang.toUpperCase() !== 'EN' ? `/${lang}` : ``;
	return `${getBaseUrl()}${langPrefix}`;
};

const getMetaDescription = () =>
	'Explore and book the top attractions, sightseeing tours, events ' +
	'and things to do in your city. Get exclusive discounts and ' +
	'priority access with Headout.';

const sendHomePageViewEvent = () => {
	Analytics.trackEvent({
		eventName: 'Home Page Viewed',
	});
	Analytics.sendPageView({
		pageType: PAGE_TYPES.NON_CITY_FEED_SCREEN,
	});
};

const mapStateToProps = (state, ownProps) => ({
	cityCodes: StateUtils.getDiscoverableCityCodes(state),
	citiesMap: StateUtils.getCitiesMap(state),
	categoryMap: StateUtils.getCategoryMap(state),
	categoryIds: StateUtils.getAllCategoryIds(state),
	currentCityCode: StateUtils.getCurrentCityCode(state),
	user: StateUtils.getUser(state),
	host: StateUtils.getHost(state),
	trendingProductIds: StateUtils.getProductIdListFromState(
		state,
		SORT_TYPE.TRENDING,
	),
	bestSellerProductIds: StateUtils.getProductIdListFromState(
		state,
		SORT_TYPE.POPULARITY,
	),
	paramLang: ownProps.params && ownProps.params.lang,
});

const mapDispatchToProps = (dispatch, ownProps) => ({
	onMountDispatch() {
		dispatch(changePage(PAGE_TYPES.NON_CITY_FEED));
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

const mergeProps = (stateProps, dispatchProps, ownProps) => {
	const onMountDispatch = () => {
		const { host } = stateProps;
		const redirectUrl = getWhitelistedCategoryUrl({ host });
		if (redirectUrl) {
			Router.replace(redirectUrl);
		}
		dispatchProps.onMountDispatch();
	};

	const onUpdateDispatch = () => {
		const { host } = stateProps;
		const redirectUrl = getWhitelistedCategoryUrl({ host });
		if (redirectUrl) {
			Router.replace(redirectUrl);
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

export {
	getMetaTags,
	getTitle,
	getCanonicalUrl,
	getMetaDescription,
	sendHomePageViewEvent,
	mapStateToProps,
	mapDispatchToProps,
	mergeProps,
};
