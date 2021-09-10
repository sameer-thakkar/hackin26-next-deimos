import Router from 'next/router';
import {
	getCitiesMap,
	getCurrentCityCode,
	getCurrentCountryCode,
	getDiscoverableCityCodes,
	getHost,
	getProductIdListFromState,
	getProductIdListFromTag,
	getUser,
} from './stateUtils';
import { getBaseUrl, getSEOLanguageLabel } from './urlUtils';
import {
	BANNER_NON_CITY_KEY,
	BANNERS_PLATFORM,
	GLOBAL_CITY_CODE,
	GLOBAL_HEADOUT_PICKS_TAG,
	HEADOUT_PICKS_EXPERIENCES,
	PAGE_TYPE,
	SEO_INDEXABLE_LANGUAGE_CODES,
	SORT_TYPE,
} from 'Constants/constants';
import { changePage } from 'Actions/page';
import { fetchProductListByTag } from 'Thunks/productList';
import { fetchBanners } from 'Thunks/banner';
import PlatformUtils from './platformUtils';
import { trackPageView } from './analytics';
import { getWhitelistedCategoryUrl } from './categoryUtils';
import { getLocalizedMetaTags } from 'Utils/localizationUtils';

export const getMetaTags = () => {
	const tags = SEO_INDEXABLE_LANGUAGE_CODES.map(lang => {
		return {
			rel: 'alternate',
			hreflang: getSEOLanguageLabel(lang),
			href: `${getBaseUrl()}${
				lang.toLowerCase() !== 'en' ? `/${lang}/` : ``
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

export const getCanonicalUrl = ({ params: { lang } }) => {
	const langPrefix = lang && lang.toUpperCase() !== 'EN' ? `/${lang}` : ``;
	return `${getBaseUrl()}${langPrefix}`;
};

export const sendHomePageViewEvent = () => {
	trackPageView({
		pageType: PAGE_TYPE.HOME,
	});
};

export const getTitle = ({ lang }) =>
	getLocalizedMetaTags(lang, 'HOMEPAGE.TITLE');

export const getMetaDescription = ({ lang }) =>
	getLocalizedMetaTags(lang, 'HOMEPAGE.DESCRIPTION');

export const mapStateToProps = (state, ownProps) => ({
	cityCodes: getDiscoverableCityCodes(state),
	citiesMap: getCitiesMap(state),
	currentCityCode: getCurrentCityCode(state),
	user: getUser(state),
	host: getHost(state),
	trendingProductIds: getProductIdListFromState(state, SORT_TYPE.TRENDING),
	bestSellerProductIds: getProductIdListFromState(
		state,
		SORT_TYPE.POPULARITY,
	),
	headoutPicksProductIds: getProductIdListFromTag(
		state,
		GLOBAL_HEADOUT_PICKS_TAG,
	).slice(0, HEADOUT_PICKS_EXPERIENCES),
	paramLang: ownProps.params && ownProps.params.lang,
	countryCode: getCurrentCountryCode(state),
});

export const mapDispatchToProps = (dispatch, ownProps) => ({
	onMountDispatch() {
		dispatch(changePage(PAGE_TYPE.HOME));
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
		dispatch(
			fetchProductListByTag({
				cityCode: GLOBAL_CITY_CODE,
				params: `sort-type=${GLOBAL_HEADOUT_PICKS_TAG}`,
				lang: ownProps.params.lang,
				tag: GLOBAL_HEADOUT_PICKS_TAG,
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
