import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { List, Map } from 'immutable';
import Router, { withRouter } from 'next/router';
import withCookies from 'HOC/withCookies';
import exitIntentDetector from 'ouibounce';
import { changeCity } from 'Actions/city';
import { fetchCityFeed } from 'Thunks/feed';
import { fetchBanners } from 'Thunks/banner';
import { fetchProductList } from 'Thunks/productList';
import { fetchCategoriesByCityCodeWithDepth } from 'Thunks/category';
import { changePage } from 'Actions/page';
import { getTitleForCity } from 'Utils/citiesFeedPage';
import {
	getApiString,
	getCategoryParams,
	getLocationObjectFromRouter,
	getWebPathString,
} from 'Utils/urlUtils';
import {
	getAvailableProductIds,
	getCategoryMap,
	getCitiesMap,
	getHost,
	getSuperCategoryIdsByCityCode,
	isDigitalExperienceCity,
} from 'Utils/stateUtils';
import ProductCardList from 'Components/common/productCardList';
import CategoryCardList from 'Components/common/categoryCardList';
import DownloadSection from 'Components/desktop/downloadSection';
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import ViewAllLink from 'Components/desktop/viewAllLink';
import BannerCarousel from 'Components/desktop/bannerCarousel';
import UniversalSearchStrip from 'Components/common/universalSearchStrip';
import {
	BANNERS_PLATFORM,
	PAGE_TYPE,
	SAFETY_BANNERS_TYPE,
	SEARCH_LOCATION,
	SORT_TYPE,
} from 'Constants/constants';
import {
	getExitIntentConfiguration,
	getTopProductIds,
	trackPageView,
} from 'Utils/analytics';
import ExpandedSubCategory from 'Components/desktop/expandedSubCategory';
import WishlistModal from 'Components/desktop/wishlistModal';
import { updateUserAttributes } from 'Actions/user';
import { strings } from 'Constants/strings';
import HelmetUtilities from 'Utils/helmetUtils';
import { getWhitelistedCategoryUrl } from 'Utils/categoryUtils';
import EmergencyBanner from 'Components/common/emergencyBanner';
import Conditional from 'Components/common/conditional';
import SafeBanner from 'Components/common/safeBanner';
import StayHomeGiftBanner from 'Containers/desktop/stayHomeGiftBanner';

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
		cookies: PropTypes.object,
		host: PropTypes.string.isRequired,
	};

	componentDidMount() {
		const { cityCode, cookies, onMountDispatch } = this.props;
		onMountDispatch({ cityCode, cookies });
		this.updateDocumentTitle();
		this.sendAnalyticsEvents();
	}

	componentWillUpdate(nextProps) {
		const { cityCode, onCityChange } = this.props;
		if (cityCode !== nextProps.cityCode) {
			onCityChange({
				cityCode: nextProps.cityCode,
			});
		}
	}

	componentDidUpdate(prevProps) {
		const { recommendedProductIds } = this.props;
		if (!prevProps.recommendedProductIds.equals(recommendedProductIds)) {
			this.sendAnalyticsEvents();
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

	sendAnalyticsEvents() {
		const {
			sendUserAttributes,
			cityDisplayName,
			recommendedProductIds,
		} = this.props;
		const top10Products = getTopProductIds(recommendedProductIds);
		trackPageView({
			pageType: PAGE_TYPE.CITY,
			...(Array.isArray(top10Products) &&
				top10Products.length && { 'Top 10 Products': top10Products }),
		});
		sendUserAttributes({ lastCityViewed: cityDisplayName });
		exitIntentDetector(false, getExitIntentConfiguration({}));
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
			location,
			query,
			lang,
			helmetFunctions,
			isDigitalExperienceCity,
			setFetchNearbyCities,
			onHideEmergencyBanner,
			showEmergencyBanner,
		} = this.props;
		return (
			<div className='feed-wrapper'>
				<HelmetUtilities {...helmetFunctions} />
				<div className='feed-page-wrapper'>
					<EmergencyBanner
						isCitiesPage={true}
						currencyCityCode={cityCode}
						onHideEmergencyBanner={onHideEmergencyBanner}
						showEmergencyBanner={showEmergencyBanner}
					/>
					<BannerCarousel
						bannerParams={`platform=${BANNERS_PLATFORM.DESKTOP}`}
					/>
					<UniversalSearchStrip
						onCityChange={onCityChange}
						cookies={cookies}
						host={host}
						searchLocation={SEARCH_LOCATION.MID}
						location={location}
						query={query}
						lang={lang}
						setFetchNearbyCities={setFetchNearbyCities}
					/>
					<Conditional if={!isDigitalExperienceCity}>
						<div className='core-column-container'>
							<SafeBanner
								type={SAFETY_BANNERS_TYPE.CITY_PAGE}
								heading={strings.SAFE_EXPERIENCE.HEADING}
								description={
									strings.SAFE_EXPERIENCE.GENERAL_DESCRIPTION
								}
							/>
						</div>
					</Conditional>
					{recommendedProductIds && recommendedProductIds.size > 0 ? (
						<div className='core-column-container'>
							<FeedSectionHeader
								headingType={'h1'}
								title={strings.formatString(
									isDigitalExperienceCity
										? strings.CTP_CFP_BESTSELLERS.title
										: strings.CTP_CFP_TOP_EXP_IN_CITY.title,
									isDigitalExperienceCity
										? ''
										: cityDisplayName,
								)}
							>
								<ViewAllLink
									href={`${
										lang && lang !== 'en' ? '/[lang]' : ''
									}/tours/[city]`}
									to={`${
										lang && lang !== 'en' ? `/${lang}` : ''
									}/tours/${getWebPathString(cityCode)}`}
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
					<Conditional if={isDigitalExperienceCity}>
						<div className='core-column-container'>
							<StayHomeGiftBanner lang={lang} />
						</div>
					</Conditional>
					<div className='core-column-container'>
						<FeedSectionHeader title={strings.CFP_OUR_COLLECTIONS}>
							<ViewAllLink
								href={`${
									lang && lang !== 'en' ? '/[lang]' : ''
								}/categories/[city]`}
								to={`${
									lang && lang !== 'en' ? `/${lang}` : ''
								}/categories/${getWebPathString(cityCode)}`}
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
			</div>
		);
	}
}

const mapStateToProps = (state, ownProps) => {
	const { query, pathname, asPath } = ownProps.router;
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const { lang } = query;
	const cityCode = getApiString(ownProps.router.query.city);
	const categoryIds =
		getSuperCategoryIdsByCityCode(state, cityCode) || new List();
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
			`sort-type=${SORT_TYPE.RECOMMENDED}`,
			'productIdList',
		]) || new List();

	return {
		location,
		lang,
		query,
		citiesMap: getCitiesMap(state),
		categoryIds,
		categoryMap: getCategoryMap(state) || new Map({}),
		isDigitalExperienceCity: isDigitalExperienceCity(state),
		cityCode,
		cityDisplayName,
		recommendedProductIds: getAvailableProductIds(
			state,
			recommendedProductIds,
		),
		host: getHost(state),
	};
};

const mapDispatchToProps = (dispatch, ownProps) => ({
	onMountDispatch({ cityCode }) {
		dispatch(changePage(PAGE_TYPE.CITY));
		// TODO: We should look forward to combine all these api calls
		dispatch(changeCity({ cityCode }));
		dispatch(
			fetchCategoriesByCityCodeWithDepth({
				cityCode,
				depth: 0,
				lang: ownProps.router.query.lang,
			}),
		);
		dispatch(
			fetchCityFeed({
				cityCode,
				depth: 1,
				lang: ownProps.router.query.lang,
			}),
		);
		dispatch(
			fetchProductList({
				cityCode,
				params: `sort-type=${SORT_TYPE.RECOMMENDED}`,
				lang: ownProps.router.query.lang,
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
					params: getCategoryParams(category),
					lang: ownProps.router.query.lang,
				}),
			);
		});
	},
	onCityChange({ cityCode }) {
		dispatch(changeCity({ cityCode }));
		dispatch(
			fetchCityFeed({
				cityCode,
				depth: 1,
				lang: ownProps.router.query.lang,
			}),
		);
		dispatch(
			fetchCategoriesByCityCodeWithDepth({
				cityCode,
				depth: 0,
				lang: ownProps.router.query.lang,
			}),
		);
		dispatch(
			fetchProductList({
				cityCode,
				params: `sort-type=${SORT_TYPE.RECOMMENDED}`,
				lang: ownProps.router.query.lang,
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

const mergeProps = (stateProps, dispatchProps, ownProps) => {
	const onMountDispatch = ({ cityCode }) => {
		const { host } = stateProps;
		const redirectUrl = getWhitelistedCategoryUrl({ host });
		if (redirectUrl) {
			Router.replace('/category/[id]', redirectUrl);
		}
		dispatchProps.onMountDispatch({ cityCode });
	};

	return {
		...stateProps,
		...dispatchProps,
		onMountDispatch,
		...ownProps,
	};
};

const connectCitiesPage = connect(
	mapStateToProps,
	mapDispatchToProps,
	mergeProps,
);

const CitiesPage = withRouter(
	connectCitiesPage(withCookies(CitiesPageElements)),
);

export default CitiesPage;
