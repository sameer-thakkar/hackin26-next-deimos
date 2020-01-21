import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { Cookies, withCookies } from 'react-cookie';
import { List } from 'immutable';
import { browserHistory } from 'react-router';
import exitIntentDetector from 'ouibounce';
import asDesktopServerPage from 'Server/desktop/asDesktopServerPage';
import { redirect } from 'Server/errors';
import CityCardList from 'Components/common/cityCardListV2';
import CategoryCardList from 'Components/common/categoryCardList';
import ProductCardList from 'Components/common/productCardList';
import FeedSectionHeader from 'Components/core/common/feedSectionHeader';
import ViewAllLink from 'Components/desktop/viewAllLink';
import DownloadSection from 'Components/desktop/downloadSection';
import CitySelectorSearchStrip from 'Components/common/citySelectorSearchStrip';
import BannerCarousel from 'Components/desktop/bannerCarousel';
import { fetchBanners } from 'Thunks/banner';
import { fetchCities } from 'Thunks/city';
import { fetchProductList } from 'Thunks/productList';
import { fetchSuperCategoriesAll } from 'Thunks/category';
import StateUtils from 'Utils/stateUtils';
import UrlUtils from 'Utils/urlUtils';
import { changePage } from 'Actions/page';
import {
	BANNER_NON_CITY_KEY,
	BANNERS_PLATFORM,
	PAGE_TYPES,
	SEARCH_LOCATION,
} from 'Constants/constants';
import Analytics from 'Utils/analytics';
import WishlistModal from 'Components/desktop/wishlistModal';
import { strings } from 'Constants/strings';
import noSSR from 'Components/core/common/noSSR';
import { getWhitelistedCategoryUrl } from 'Utils/hostUtils';

class NonCitiesPageElements extends React.Component {
	static propTypes = {
		citiesMap: PropTypes.object.isRequired,
		categoryIds: PropTypes.instanceOf(List).isRequired,
		bannerImages: PropTypes.array,
		bannerImageClickUrls: PropTypes.array,
		trendingProductIds: PropTypes.instanceOf(List).isRequired,
		bestSellerProductIds: PropTypes.instanceOf(List).isRequired,
		onMountDispatch: PropTypes.func.isRequired,
		onUpdateDispatch: PropTypes.func.isRequired,
		inTransition: PropTypes.bool,
		user: PropTypes.object,
		cookies: PropTypes.instanceOf(Cookies).isRequired,
		host: PropTypes.string.isRequired,
	};

	componentDidMount() {
		this.props.onMountDispatch();
		Analytics.sendPageView({
			pageType: Analytics.PageTypes.NON_CITY_FEED_SCREEN,
		});
		exitIntentDetector(false, Analytics.getExitIntentConfiguration({}));
	}

	componentDidUpdate() {
		this.props.onUpdateDispatch();
	}

	getCitiesAsArray() {
		const { citiesMap } = this.props;
		return citiesMap.toArray();
	}

	componentName = 'non-cities-page';

	render() {
		const {
			host,
			inTransition,
			bestSellerProductIds,
			categoryIds,
			cookies,
		} = this.props;
		return inTransition ? null : (
			<div className='feed-wrapper'>
				<BannerCarousel
					bannerParams={`platform=${BANNERS_PLATFORM.DESKTOP}`}
				/>
				<CitySelectorSearchStrip
					cookies={cookies}
					host={host}
					searchLocation={SEARCH_LOCATION.MID}
				/>
				<div className='core-column-container'>
					<FeedSectionHeader title={strings.CT_HEADER} />
					<CityCardList renderImagesInServer={true} />
					<hr className='core-section-divider' />
				</div>
				<div className='core-column-container'>
					<FeedSectionHeader
						title={strings.CTP_CFP_HEADOUT_PICKS.title}
					>
						<ViewAllLink to='/tours/new-york?sort-type=POPULARITY' />
					</FeedSectionHeader>
					<ProductCardList
						productIds={bestSellerProductIds}
						showCityName
						className={this.componentName}
						listNameInAnalytics='Headout Picks'
					/>
					<hr className='core-section-divider' />
				</div>
				<div className='core-column-container'>
					<FeedSectionHeader title={strings.CFP_OUR_COLLECTIONS} />
					<CategoryCardList
						categoryIds={categoryIds}
						limit={16}
						className='category-card-list'
						categoryClickTarget='_blank'
					/>
				</div>
				<DownloadSection />
				<WishlistModal />
			</div>
		);
	}
}

const mapStateToProps = (state, _ownProps) => {
	const categoryIds = StateUtils.getAllCategoryIds(state);
	const trendingProductIds = StateUtils.getProductIdListFromState(
		state,
		'TRENDING',
	);
	const bestSellerProductIds = StateUtils.getProductIdListFromState(
		state,
		'POPULARITY',
	);

	return {
		citiesMap: state.get('city').get('citiesMap'),
		categoryIds,
		trendingProductIds,
		bestSellerProductIds,
		currentCityCode: state.get('city').get('currentCityCode'),
		user: StateUtils.getUser(state),
		host: StateUtils.getHost(state),
	};
};

const mapDispatchToProps = (dispatch, ownProps) => ({
	onMountDispatch() {
		dispatch(changePage(PAGE_TYPES.NON_CITY_FEED));
		dispatch(fetchSuperCategoriesAll({ lang: ownProps.params.lang }));
		// TODO: Shouldn't he hardcoded. Moreover the api call should be combined.
		dispatch(
			fetchProductList({
				cityCode: 'DUBAI',
				params: 'sort-type=POPULARITY',
				lang: ownProps.params.lang,
			}),
		);
		dispatch(
			fetchProductList({
				cityCode: 'PARIS',
				params: 'sort-type=POPULARITY',
				lang: ownProps.params.lang,
			}),
		);
		dispatch(
			fetchProductList({
				cityCode: 'NEW_YORK',
				params: 'sort-type=POPULARITY',
				lang: ownProps.params.lang,
			}),
		);
		dispatch(
			fetchProductList({
				cityCode: 'DUBAI',
				params: 'sort-type=TRENDING',
				lang: ownProps.params.lang,
			}),
		);
		dispatch(
			fetchProductList({
				cityCode: 'PARIS',
				params: 'sort-type=TRENDING',
				lang: ownProps.params.lang,
			}),
		);
		dispatch(
			fetchProductList({
				cityCode: 'NEW_YORK',
				params: 'sort-type=TRENDING',
				lang: ownProps.params.lang,
			}),
		);
		dispatch(
			fetchBanners({
				cityCode: BANNER_NON_CITY_KEY,
				params: `platform=${BANNERS_PLATFORM.DESKTOP}`,
			}),
		);
	},
});

const mergeProps = (stateProps, dispatchProps, _ownProps) => {
	const onMountDispatch = () => {
		const { host, currentCityCode } = stateProps;
		const redirectUrl = getWhitelistedCategoryUrl({ host });
		if (redirectUrl) {
			browserHistory.replace(redirectUrl);
		} else if (currentCityCode) {
			browserHistory.push(
				`/cities/${UrlUtils.getWebPathString(
					stateProps.currentCityCode,
				)}`,
			);
		}
		dispatchProps.onMountDispatch();
	};

	const onUpdateDispatch = () => {
		const { host, currentCityCode } = stateProps;
		const redirectUrl = getWhitelistedCategoryUrl({ host });
		if (redirectUrl) {
			browserHistory.replace(redirectUrl);
		} else if (currentCityCode) {
			browserHistory.push(
				`/cities/${UrlUtils.getWebPathString(
					stateProps.currentCityCode,
				)}`,
			);
		}
	};

	return {
		...stateProps,
		...dispatchProps,
		onMountDispatch,
		onUpdateDispatch,
	};
};

// To be called from server end
const getTitle = () =>
	'Headout: Discover Attractions, Activities & Events In Your City';

const getCanonicalUrl = () => `${UrlUtils.getBaseUrl()}`;

const getMetaDescription = () =>
	'Explore and book the top attractions, sightseeing tours, events ' +
	'and things to do in your city. Get exclusive discounts and ' +
	'priority access with Headout.';

const fetchData = ({ store, params, req }) =>
	Promise.all([
		store.dispatch(fetchCities()),
		store.dispatch(fetchSuperCategoriesAll({ lang: params.lang })),
		store.dispatch(
			fetchProductList({
				cityCode: 'DUBAI',
				params: 'sort-type=POPULARITY',
				lang: params.lang,
				req,
			}),
		),
		store.dispatch(
			fetchProductList({
				cityCode: 'PARIS',
				params: 'sort-type=POPULARITY',
				lang: params.lang,
				req,
			}),
		),
		store.dispatch(
			fetchProductList({
				cityCode: 'NEW_YORK',
				params: 'sort-type=POPULARITY',
				lang: params.lang,
				req,
			}),
		),
		store.dispatch(
			fetchProductList({
				cityCode: 'DUBAI',
				params: 'sort-type=TRENDING',
				lang: params.lang,
				req,
			}),
		),
		store.dispatch(
			fetchProductList({
				cityCode: 'PARIS',
				params: 'sort-type=TRENDING',
				lang: params.lang,
				req,
			}),
		),
		store.dispatch(
			fetchProductList({
				cityCode: 'NEW_YORK',
				params: 'sort-type=TRENDING',
				lang: params.lang,
				req,
			}),
		),
		store.dispatch(
			fetchBanners({
				cityCode: BANNER_NON_CITY_KEY,
				params: `platform=${BANNERS_PLATFORM.DESKTOP}`,
			}),
		),
	]);

const checkForRedirect = ({ store, location }) => {
	const isBot = StateUtils.isBot(store.getState());
	const host = StateUtils.getHost(store.getState());
	const redirectUrl = getWhitelistedCategoryUrl({ host });
	if (redirectUrl) {
		return Promise.reject(redirect(redirectUrl));
	}
	const userLandingUrl = StateUtils.getUserLandingUrl(store.getState());
	if (userLandingUrl) {
		return Promise.reject(redirect(userLandingUrl));
	}
	const cityCode = StateUtils.getCurrentCityCode(store.getState());
	if (cityCode && !isBot) {
		return Promise.reject(
			redirect(
				`/cities/${UrlUtils.getWebPathString(cityCode)}${
					location.search
				}`,
			),
		);
	}
	return Promise.resolve(); // Do nothing if user city is not found
};

const prePush = pageInfo => checkForRedirect(pageInfo);
const preRender = pageInfo => fetchData(pageInfo);

const asNonCitiesServerPage = asDesktopServerPage({
	getTitle,
	getCanonicalUrl,
	getMetaDescription,
	prePush,
	preRender,
});
const connectNonCitiesPage = connect(
	mapStateToProps,
	mapDispatchToProps,
	mergeProps,
);
const createNonCitiesPage = comp =>
	asNonCitiesServerPage(connectNonCitiesPage(comp));

const NonCitiesPage = createNonCitiesPage(
	noSSR(withCookies(NonCitiesPageElements)),
);

export default NonCitiesPage;
