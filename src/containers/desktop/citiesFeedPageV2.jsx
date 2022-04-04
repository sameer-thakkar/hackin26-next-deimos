/* Node Dependencies */
import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import styled from 'styled-components';
import Router, { withRouter } from 'next/router';
import withCookies from 'HOC/withCookies';
import exitIntentDetector from 'ouibounce';
import dynamic from 'next/dynamic';

/* Redux Store */
import { changeCity } from 'Actions/city';
import { fetchCategoryFeed } from 'Thunks/categories';
import { fetchBanners } from 'Thunks/banner';
import { fetchProductList } from 'Thunks/productList';
import { changePage } from 'Actions/page';
import { updateUserAttributes } from 'Actions/user';

/* Utilities */
import {
	getApiString,
	getCategoryParams,
	getLocationObjectFromRouter,
	getWebPathString,
} from 'Utils/urlUtils';
import {
	getAvailableProductIds,
	getCategoryIdsByCityCode,
	getCitiesMap,
	getCurrentCountryCode,
	getHost,
	getNearByCityCodes,
	isDigitalExperienceCity,
} from 'Utils/stateUtils';
import {
	getExitIntentConfiguration,
	getTopProductIds,
	trackPageView,
} from 'Utils/analytics';
import HelmetUtilities from 'Utils/helmetUtils';
import { getWhitelistedCategoryUrl } from 'Utils/categoryUtils';
import { getGlobalPageUrlAsPath, getGlobalPageUrlHref } from 'Utils/cityUtils';

/* Components/Containers */
import ProductCardList from 'Components/common/productCardList';
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import ViewAllLink from 'Components/desktop/viewAllLink';
import BannerCarousel from 'Components/desktop/bannerCarousel';
import UniversalSearchStrip from 'Components/common/universalSearchStrip';
import ExpandedCategoryView from 'Components/desktop/expandedCategoryView';
import WishlistModal from 'Components/desktop/wishlistModal';
import Conditional from 'Components/common/conditional';
import SafeBanner from 'Components/common/safeBanner';
import StayHomeGiftBanner from 'Containers/desktop/stayHomeGiftBanner';
import TopAttractionSection from 'Components/desktop/topAttractionSection';
import ThingsToDoSection from 'Components/desktop/thingsToDoSection';
import CityCardList from 'Components/common/cityCardListV2';
import BreadCrumb from 'Components/common/breadCrumb';
import DownloadAppSection from 'Components/desktop/downloadAppSection';
const LongFormContent = dynamic(() =>
	import('Components/common/longFormContent'),
);

/* Constants */
import {
	BANNERS_PLATFORM,
	PAGE_TYPE,
	SAFETY_BANNERS_TYPE,
	SEARCH_LOCATION,
	SORT_TYPE,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

/* Styled Components */
const SpaceBlock = styled.div`
	height: ${props => props.space}rem;
`;

const BreadCrumbContainer = styled.div`
	width: 100%;
	max-width: 120rem;
	margin: 8.4rem auto 3.2rem;
`;

class CitiesPageElements extends React.Component {
	static propTypes = {
		location: PropTypes.object,
		citiesMap: PropTypes.object,
		cityDisplayName: PropTypes.string,
		cityCode: PropTypes.string,
		onMountDispatch: PropTypes.func,
		expandCategories: PropTypes.func,
		onCityChange: PropTypes.func,
		sendUserAttributes: PropTypes.func,
		cookies: PropTypes.object,
		host: PropTypes.string,
		handleSearchBarDropdown: PropTypes.func,
		searchBarDropdownStatus: PropTypes.string,
	};

	componentDidMount() {
		const { cityCode, cookies, onMountDispatch } = this.props;
		onMountDispatch({ cityCode, cookies });
		this.sendAnalyticsEvents();
	}

	UNSAFE_componentWillUpdate(nextProps) {
		const { cityCode, onCityChange } = this.props;
		if (cityCode !== nextProps.cityCode) {
			onCityChange({
				cityCode: nextProps.cityCode,
			});
		}
	}

	componentDidUpdate(prevProps) {
		const { recommendedProductIds } = this.props;
		if (prevProps.recommendedProductIds !== recommendedProductIds) {
			this.sendAnalyticsEvents();
		}
	}

	getExpandedCategories() {
		const { categoryIds, location, cityCode, cityDisplayName } = this.props;
		return categoryIds.map(categoryId => (
			<div className='core-column-container' key={categoryId}>
				<ExpandedCategoryView
					location={location}
					categoryId={categoryId}
					cityCode={cityCode}
					cityDisplayName={cityDisplayName}
				/>
			</div>
		));
	}

	sendAnalyticsEvents() {
		const {
			sendUserAttributes,
			cityDisplayName,
			availableRecommendedProductIds,
		} = this.props;
		const top10Products = getTopProductIds(availableRecommendedProductIds);
		trackPageView({
			pageType: PAGE_TYPE.CITY,
			...(Array.isArray(top10Products) &&
				top10Products.length && { 'Top 10 Products': top10Products }),
		});
		sendUserAttributes({ lastCityViewed: cityDisplayName });
		exitIntentDetector(false, getExitIntentConfiguration({}));
	}

	componentName = 'cities-page';

	render() {
		const {
			availableRecommendedProductIds,
			cookies,
			cityDisplayName,
			host,
			onCityChange,
			cityCode,
			location,
			query,
			lang,
			helmetFunctions,
			isDigitalExperienceCity,
			setFetchNearbyCities,
			handleSearchBarDropdown,
			searchBarDropdownStatus,
			nearByCityCodes,
			prismicLongFormContent,
		} = this.props;
		const { slices, lfcSuffixOverride, wrapInFAQSchema } =
			prismicLongFormContent || {};
		const linkTexts = [
			strings.BREADCRUMB_HOME,
			strings.formatString(strings.THINGS_TO_DO_IN_CITY, cityDisplayName),
		];
		const linkUrls = [getGlobalPageUrlAsPath({ lang }), ''];
		const linkHrefs = [getGlobalPageUrlHref({ lang }), ''];

		return (
			<div className='feed-wrapper'>
				<HelmetUtilities {...helmetFunctions} />
				<div className='feed-page-wrapper'>
					<BannerCarousel
						bannerParams={`platform=${BANNERS_PLATFORM.DESKTOP}`}
						cityDisplayName={cityDisplayName}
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
						searchBarDropdownStatus={searchBarDropdownStatus}
						handleSearchBarDropdown={handleSearchBarDropdown}
						autoScrollOnFocus
					/>
					<SpaceBlock space={0.8} />
					<Conditional if={!isDigitalExperienceCity}>
						<div className='core-column-container'>
							<SafeBanner type={SAFETY_BANNERS_TYPE.CITY_PAGE} />
						</div>
					</Conditional>
					<SpaceBlock space={!isDigitalExperienceCity ? 1.2 : 3.2} />
					{availableRecommendedProductIds &&
					availableRecommendedProductIds.length > 0 ? (
						<div className='core-column-container'>
							<FeedSectionHeader
								headingType={'h2'}
								title={strings.formatString(
									isDigitalExperienceCity
										? strings.CTP_CFP_BESTSELLERS.title
										: strings.CTP_CFP_TOP_EXP_IN_CITY.title,
									isDigitalExperienceCity
										? ''
										: cityDisplayName,
								)}
							>
								<Conditional
									if={
										availableRecommendedProductIds.length >
										4
									}
								>
									<ViewAllLink
										href={`${
											lang && lang !== 'en'
												? '/[lang]'
												: ''
										}/tours/[city]`}
										to={`${
											lang && lang !== 'en'
												? `/${lang}`
												: ''
										}/tours/${getWebPathString(cityCode)}`}
									/>
								</Conditional>
							</FeedSectionHeader>
							<ProductCardList
								productIds={availableRecommendedProductIds}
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
					<TopAttractionSection
						lang={lang}
						cityCode={cityCode}
						cityName={cityDisplayName}
					/>
					<SpaceBlock space={7.2} />
					{this.getExpandedCategories()}
					<ThingsToDoSection
						cityDisplayName={cityDisplayName}
						cityCode={cityCode}
						lang={lang}
					/>
					<SpaceBlock space={6} />
					<div className='core-column-container'>
						<FeedSectionHeader
							headingType={'h2'}
							title={strings.NEARBY_DESTINATION}
						>
							<ViewAllLink
								href={`${
									lang && lang !== 'en' ? `/[lang]` : ''
								}/cities`}
								to={`${
									lang && lang !== 'en' ? `/${lang}` : ''
								}/cities`}
							/>
						</FeedSectionHeader>
						<CityCardList
							renderImagesInServer={false}
							paramLang={lang}
							preCalculatedCityCodes={nearByCityCodes}
							isNearByCitiesSection
						/>
					</div>
					<Conditional if={slices}>
						<LongFormContent
							slices={slices}
							isAmp={false}
							lfcSuffixOverride={lfcSuffixOverride}
							entityDisplayName={cityDisplayName}
							wrapInFAQSchema={wrapInFAQSchema}
						/>
					</Conditional>
					<BreadCrumbContainer>
						<BreadCrumb
							linkTexts={linkTexts}
							linkUrls={linkUrls}
							linkHrefs={linkHrefs}
						/>
					</BreadCrumbContainer>
					<DownloadAppSection isMid={true} />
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
	const categoryIds = getCategoryIdsByCityCode(state, cityCode) || [];
	const cityDisplayName = state?.city?.citiesMap?.[cityCode]?.displayName;
	const recommendedProductIds =
		state?.productList?.[cityCode]?.[`sort-type=${SORT_TYPE.RECOMMENDED}`]
			?.productIdList || [];
	return {
		location,
		lang,
		query,
		citiesMap: getCitiesMap(state),
		categoryIds,
		isDigitalExperienceCity: isDigitalExperienceCity(state),
		cityCode,
		cityDisplayName,
		recommendedProductIds,
		availableRecommendedProductIds: getAvailableProductIds(
			state,
			recommendedProductIds,
		),
		host: getHost(state),
		countryCode: getCurrentCountryCode(state),
		nearByCityCodes: getNearByCityCodes(state),
	};
};

const mapDispatchToProps = (dispatch, ownProps) => ({
	onMountDispatch({ cityCode }) {
		dispatch(changePage(PAGE_TYPE.CITY));
		dispatch(changeCity({ cityCode }));
		dispatch(
			fetchCategoryFeed({
				cityCode,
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
			fetchCategoryFeed({
				cityCode,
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
