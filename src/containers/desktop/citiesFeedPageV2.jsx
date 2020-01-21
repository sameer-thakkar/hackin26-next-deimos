import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { List, Map } from 'immutable';
import { browserHistory } from 'react-router';
import { Cookies, withCookies } from 'react-cookie';
import exitIntentDetector from 'ouibounce';
import { changeCity } from 'Actions/city';
import { fetchCityFeed } from 'Thunks/feed';
import asDesktopServerPage from 'Server/desktop/asDesktopServerPage';
import { fetchBanners } from 'Thunks/banner';
import { fetchProductList } from 'Thunks/productList';
import {
	fetchCategoriesByCityCodeWithDepth,
	fetchSuperCategoriesAll,
} from 'Thunks/category';
import { changePage } from 'Actions/page';
import {
	getCanonicalUrl,
	getMetaDescription,
	getTitle,
	getTitleForCity,
	prePush,
} from '../common/citiesFeedPage';
import Gen from 'Utils/gen';
import UrlUtils from 'Utils/urlUtils';
import StateUtils from 'Utils/stateUtils';
import ProductCardList from 'Components/common/productCardList';
import CategoryCardList from 'Components/common/categoryCardList';
import DownloadSection from 'Components/desktop/downloadSection';
import FeedSectionHeader from 'Components/core/common/feedSectionHeader';
import ViewAllLink from 'Components/desktop/viewAllLink';
import BannerCarousel from 'Components/desktop/bannerCarousel';
import CitySelectorSearchStrip from 'Components/common/citySelectorSearchStrip';
import {
	BANNERS_PLATFORM,
	PAGE_TYPES,
	SEARCH_LOCATION,
} from 'Constants/constants';
import Analytics from 'Utils/analytics';
import ExpandedSubCategory from 'Components/desktop/expandedSubCategory';
import WishlistModal from 'Components/desktop/wishlistModal';
import { fetchCities } from 'Thunks/city';
import { updateUserAttributes } from 'Actions/user';
// import noSSR from 'Components/core/common/noSSR';
import { strings } from 'Constants/strings';
import AnalyticsUtils from 'Utils/analyticsUtils';
import { getWhitelistedCategoryUrl } from 'Utils/hostUtils';

class CitiesPageElements extends React.Component {
	static propTypes = {
		location: PropTypes.object.isRequired,
		citiesMap: PropTypes.object,
		cityDisplayName: PropTypes.string,
		categoryIds: PropTypes.instanceOf(List).isRequired,
		categoryMap: PropTypes.instanceOf(Map).isRequired,
		cityCode: PropTypes.string.isRequired,
		recommendedProductIds: PropTypes.instanceOf(List).isRequired,
		onMountDispatch: PropTypes.func.isRequired,
		expandCategories: PropTypes.func.isRequired,
		onCityChange: PropTypes.func.isRequired,
		sendUserAttributes: PropTypes.func.isRequired,
		cookies: PropTypes.instanceOf(Cookies).isRequired,
		host: PropTypes.string.isRequired,
	};

	componentDidMount() {
		const { cityCode, cookies, onMountDispatch } = this.props;
		this.sendPageView();
		onMountDispatch({ cityCode, cookies });
		this.updateDocumentTitle();
		this.sendAnalyticEvents();
	}

	componentWillUpdate(nextProps) {
		const { cityCode, onCityChange } = this.props;
		if (cityCode !== nextProps.cityCode) {
			onCityChange({
				cityCode: nextProps.cityCode,
				cookies: nextProps.cookies,
			});
		}
	}

	componentDidUpdate(prevProps) {
		const { recommendedProductIds } = this.props;
		if (prevProps.recommendedProductIds !== recommendedProductIds) {
			this.sendAnalyticEvents();
		}
		this.updateDocumentTitle();
	}

	getExpandedCategories() {
		const { categoryIds, location } = this.props;
		return categoryIds.slice(0, 7).map(categoryId => (
			<div className='core-column-container' key={categoryId}>
				<ExpandedSubCategory
					location={location}
					subCategoryId={categoryId}
				/>
			</div>
		));
	}

	sendPageView = () => {
		Analytics.sendPageView({
			pageType: Analytics.PageTypes.CITY_FEED_SCREEN,
		});
	};

	sendAnalyticEvents() {
		const {
			sendUserAttributes,
			cityDisplayName,
			recommendedProductIds,
		} = this.props;
		const top10Products = AnalyticsUtils.getTopProductIds(
			recommendedProductIds,
		);
		if (Array.isArray(top10Products) && top10Products.length) {
			Analytics.trackEvent({
				eventName: 'City Viewed',
				top10Products,
			});
		}
		sendUserAttributes({ lastCityViewed: cityDisplayName });
		exitIntentDetector(false, Analytics.getExitIntentConfiguration({}));
	}

	updateDocumentTitle() {
		const { cityDisplayName } = this.props;
		document.title = cityDisplayName
			? getTitleForCity(cityDisplayName) || document.title
			: document.title;
	}

	componentName = 'cities-page';

	render() {
		const {
			recommendedProductIds,
			cookies,
			cityDisplayName,
			host,
			onCityChange,
			cityCode,
			categoryIds,
		} = this.props;
		return (
			<div className='feed-wrapper'>
				<BannerCarousel
					bannerParams={`platform=${BANNERS_PLATFORM.DESKTOP}`}
				/>
				<CitySelectorSearchStrip
					onCityChange={onCityChange}
					cookies={cookies}
					host={host}
					searchLocation={SEARCH_LOCATION.MID}
				/>
				{recommendedProductIds && recommendedProductIds.size > 0 ? (
					<div className='core-column-container'>
						<FeedSectionHeader
							headingType={'h1'}
							title={strings.formatString(
								strings.CTP_CFP_TOP_EXP_IN_CITY.title,
								cityDisplayName,
							)}
						>
							<ViewAllLink
								to={`/tours/${UrlUtils.getWebPathString(
									cityCode,
								)}`}
							/>
						</FeedSectionHeader>
						<ProductCardList
							productIds={recommendedProductIds}
							showCityName={false}
							className={this.componentName}
							listNameInAnalytics='Headout Picks'
							renderImagesInServer={true}
						/>
					</div>
				) : null}
				<div className='core-column-container'>
					<FeedSectionHeader title={strings.CFP_OUR_COLLECTIONS}>
						<ViewAllLink
							to={`/categories/${UrlUtils.getWebPathString(
								cityCode,
							)}`}
						/>
					</FeedSectionHeader>
					<CategoryCardList
						categoryIds={categoryIds}
						limit={8}
						className='category-card-list'
					/>
				</div>

				{this.getExpandedCategories()}

				<DownloadSection />
				<WishlistModal />
			</div>
		);
	}
}

const mapStateToProps = (state, ownProps) => {
	const cityCode = UrlUtils.getApiString(ownProps.params.city);
	const categoryIds =
		StateUtils.getSuperCategoryIdsByCityCode(state, cityCode) || new List();
	const cityDisplayName = state.getIn([
		'city',
		'citiesMap',
		cityCode,
		'displayName',
	]);
	const recommendedProductIds =
		state.getIn([
			'productList',
			cityCode,
			'sort-type=RECOMMENDED',
			'productIdList',
		]) || new List();

	return {
		location: ownProps.location,
		citiesMap: state.getIn(['city', 'citiesMap']),
		categoryIds,
		categoryMap: StateUtils.getCategoryMap(state) || new Map({}),
		cityCode,
		cityDisplayName,
		recommendedProductIds,
		host: StateUtils.getHost(state),
	};
};

const mapDispatchToProps = (dispatch, ownProps) => ({
	onMountDispatch({ cityCode, cookies }) {
		dispatch(changePage(PAGE_TYPES.CITY_FEED));
		// TODO: We should look forward to combine all these api calls
		dispatch(changeCity({ cityCode, cookies }));
		dispatch(
			fetchCategoriesByCityCodeWithDepth({
				cityCode,
				depth: 0,
				lang: ownProps.params.lang,
			}),
		);
		dispatch(
			fetchCityFeed({ cityCode, depth: 1, lang: ownProps.params.lang }),
		);
		dispatch(
			fetchProductList({
				cityCode,
				params: 'sort-type=RECOMMENDED',
				lang: ownProps.params.lang,
			}),
		);
		dispatch(
			fetchBanners({
				cityCode,
				params: `platform=${BANNERS_PLATFORM.DESKTOP}`,
			}),
		);
	},
	expandCategories(cityCode, categories) {
		categories.forEach(category => {
			dispatch(
				fetchProductList({
					cityCode,
					params: UrlUtils.getCategoryParams(category),
					lang: ownProps.params.lang,
				}),
			);
		});
	},
	onCityChange({ cityCode, cookies }) {
		dispatch(changeCity({ cityCode, cookies }));
		dispatch(
			fetchCityFeed({ cityCode, depth: 1, lang: ownProps.params.lang }),
		);
		dispatch(
			fetchCategoriesByCityCodeWithDepth({
				cityCode,
				depth: 0,
				lang: ownProps.params.lang,
			}),
		);
		dispatch(
			fetchProductList({
				cityCode,
				params: 'sort-type=RECOMMENDED',
				lang: ownProps.params.lang,
			}),
		);
		dispatch(
			fetchBanners({
				cityCode,
				params: `platform=${BANNERS_PLATFORM.DESKTOP}`,
			}),
		);
	},
	sendUserAttributes(attributes) {
		dispatch(updateUserAttributes(attributes));
	},
});

const mergeProps = (stateProps, dispatchProps, _ownProps) => {
	const onMountDispatch = ({ cityCode, cookies }) => {
		const { host } = stateProps;
		const redirectUrl = getWhitelistedCategoryUrl({ host });
		if (redirectUrl) {
			browserHistory.replace(redirectUrl);
		}
		dispatchProps.onMountDispatch({ cityCode, cookies });
	};

	return {
		...stateProps,
		...dispatchProps,
		onMountDispatch,
	};
};

const fetchData = ({ store, params, cookies, req }) => {
	const currentCityCode = Gen.getSanitizedCityName(params.city);
	return Promise.all([
		store.dispatch(changePage(PAGE_TYPES.CITY_FEED)),
		store.dispatch(changeCity({ cityCode: currentCityCode, cookies })),
		// cities and super-categories are required for alt-footer
		store.dispatch(fetchSuperCategoriesAll({ lang: params.lang })),
		store.dispatch(fetchCities()),
		store.dispatch(
			fetchCityFeed({
				cityCode: currentCityCode,
				depth: 1,
				lang: params.lang,
			}),
		),
		store.dispatch(
			fetchProductList({
				cityCode: currentCityCode,
				params: 'sort-type=RECOMMENDED',
				lang: params.lang,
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
};

const asCitiesServerPage = asDesktopServerPage({
	getTitle,
	getMetaDescription,
	getCanonicalUrl,
	fetchData,
	preRender: fetchData,
	prePush,
});
const connectCitiesPage = connect(
	mapStateToProps,
	mapDispatchToProps,
	mergeProps,
);
const createCitiesPage = comp => asCitiesServerPage(connectCitiesPage(comp));

const CitiesPage = createCitiesPage(withCookies(CitiesPageElements));

export default CitiesPage;
