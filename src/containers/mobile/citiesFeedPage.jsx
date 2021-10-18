/* Node Modules */
import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { List } from 'immutable';
import styled from 'styled-components';
import Router, { withRouter } from 'next/router';
import { getFontDetailsByLabel } from '@headout/aer';
import Link from 'next/link';

/* Actions/Thunks */
import withCookies from 'HOC/withCookies';
import { changeCity } from 'Actions/city';
import { fetchBanners } from 'Thunks/banner';
import { fetchCategoryFeed } from 'Thunks/categories';
import { fetchProductList } from 'Thunks/productList';
import { changePage } from 'Actions/page';
import { updateUserAttributes } from 'Actions/user';

/* Utilities */
import {
	getApiString,
	getLocationObjectFromRouter,
	getWebPathString,
} from 'Utils/urlUtils';
import Banner from 'Models/banner';
import { getTopProductIds, trackPageView } from 'Utils/analytics';
import {
	getAvailableProductIds,
	getBanners as getBannersfromStateUtils,
	getCitiesMap,
	getDiscoverableCityCodes,
	getHost,
	getCategoryIdsByCityCode,
	isDigitalExperienceCity,
	getNearByCityCodes,
	getCurrentCountryCode,
} from 'Utils/stateUtils';
import HelmetUtilities from 'Utils/helmetUtils';
import { getWhitelistedCategoryUrl } from 'Utils/categoryUtils';
import {
	getSafetyBannerDescription,
	getSafetyBannerHeading,
} from 'Utils/safetyLabelUtils';
import { getGlobalPageUrlAsPath, getGlobalPageUrlHref } from 'Utils/cityUtils';

/* Components/Containers */
import ProductCardGrid from 'Components/mobile/productCardGrid';
import BannerCarousel from 'Components/mobile/bannerCarousel';
import TopAttractionSection from 'Components/mobile/topAttractionSection';
import ThingsToDoSection from 'Components/mobile/thingsToDoSection';
import SearchBox from 'Components/common/searchBox';
import Heading from 'Components/common/heading';
import ExpandedCategoryView from 'Components/mobile/expandedCategoryView';
import LH2 from 'Components/common/localizedTags/localizedHeading2';
import Conditional from 'Components/common/conditional';
import SafeBanner from 'Components/common/safeBanner';
import HorizontalCityCardList from 'Components/mobile/horizontalCityCardList';
import BreadCrumb from 'Components/common/breadCrumb';
import DownloadSection from 'Components/mobile/downloadSection';
import WhyHeadoutStrip from 'Components/mobile/whyHeadoutStrip';
import LSpan from 'Components/common/localizedTags/localizedSpan';

/* Constants */
import {
	BANNER_IMAGE_URLS_MOBILE,
	BANNERS_PLATFORM,
	PAGE_TYPE,
	SAFETY_BANNERS_TYPE,
	SEARCH_LOCATION,
	SORT_TYPE,
} from 'Constants/constants';
import { strings } from 'Constants/strings';
import { ChevronRightSvg } from 'Assets/svg/feedPage';

/* Typography */
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

/* Styled Components */
const CityPageWrapper = styled.div`
	.heading-text {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		max-width: 69%;
		color: ${colors.GREY['44']};
	}

	.heading-desc-text {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
		color: ${colors.GREY['66']};
	}

	.view-all-text {
		${getFontDetailsByLabel(TYPE_LABELS.BUTTON_SMALL)};
		color: ${colors.GREY['44']};
	}
	.no-padding-top {
		padding-top: 0;
	}
	.circular-categories-container .nearby-cities-see-all {
		top: 4px;
	}

	.things-to-do-section {
		margin-top: 0;
	}
`;

const HeadingSection = styled.div`
	display: flex;
	margin: 2.4em;
	justify-content: space-between;
	align-items: center;
	.heading-text {
		max-width: none !important;
	}
	.city-page-heading-container {
		max-width: 70% !important;
	}
	a {
		margin-left: 2.4em;
		.show-more-container-mobile {
			display: flex;
			justify-content: center;
			align-items: center;
		}
		svg {
			height: 1rem;
			width: 1rem;
			stroke: #444;
			margin-left: 0.3em;
			stroke-width: 0.13rem;
		}
		.view-all-text {
			${getFontDetailsByLabel(TYPE_LABELS.BUTTON_SMALL)};
			color: ${colors.GREY['44']};
		}
	}
`;

const SpaceBlock = styled.div`
	width: 100%;
	height: 2.4em;
`;

const SectionSpaceBlock = styled.div`
	width: 100%;
	height: 5.6em;
`;

const BreadCrumbContainer = styled.div`
	padding: 2.4rem;
`;

class CitiesPageElements extends React.Component {
	static propTypes = {
		citiesMap: PropTypes.object,
		paramLang: PropTypes.string,
		cityDisplayName: PropTypes.string,
		banners: PropTypes.object,
		categoryIds: PropTypes.instanceOf(List).isRequired,
		categoryMap: PropTypes.instanceOf(Map).isRequired,
		cityCode: PropTypes.string.isRequired,
		trendingProductIds: PropTypes.instanceOf(List).isRequired,
		recommendedProductIds: PropTypes.instanceOf(List).isRequired,
		bestSellerProductIds: PropTypes.instanceOf(List).isRequired,
		onMountDispatch: PropTypes.func.isRequired,
		onCityChange: PropTypes.func.isRequired,
		cookies: PropTypes.object,
		host: PropTypes.string,
		isDigitalExperienceCity: PropTypes.bool,
	};

	componentDidMount() {
		const { cityCode, onMountDispatch } = this.props;
		onMountDispatch({ cityCode });
		this.sendAnalyticsEvents();
		window.scrollTo({
			top: 0,
			left: 0,
			behavior: 'smooth',
		});
	}

	componentDidUpdate(prevProps) {
		const { cityCode, onCityChange, recommendedProductIds } = this.props;
		if (cityCode !== prevProps.cityCode) {
			onCityChange({ cityCode });
		}
		if (!prevProps.recommendedProductIds.equals(recommendedProductIds)) {
			this.sendAnalyticsEvents();
		}
	}

	showCategories = () => {
		const { categoryIds, location, cityCode, cityDisplayName } = this.props;
		return categoryIds
			.map(categoryId => (
				<ExpandedCategoryView
					cityCode={cityCode}
					location={location}
					categoryId={categoryId}
					key={categoryId}
					className='feed-container no-padding-top'
					gridClassName={this.componentName}
					cityDisplayName={cityDisplayName}
				/>
			))
			.toArray();
	};

	sendAnalyticsEvents = () => {
		const { cityDisplayName, recommendedProductIds } = this.props;
		const top10Products = getTopProductIds(recommendedProductIds);
		updateUserAttributes({ lastCityViewed: cityDisplayName });
		trackPageView({
			pageType: PAGE_TYPE.CITY,
			...(Array.isArray(top10Products) &&
				top10Products.length && { 'Top 10 Products': top10Products }),
		});
	};

	componentName = 'cities-page';
	render() {
		const {
			citiesMap,
			paramLang,
			cityDisplayName,
			cityCode,
			banners,
			recommendedProductIds,
			helmetFunctions,
			isDigitalExperienceCity,
			cityCodes,
			countryCode,
			nearByCityCodes,
		} = this.props;
		if (!citiesMap) return null;
		const safetyBannerDescription = getSafetyBannerDescription({
			countryCode,
			type: SAFETY_BANNERS_TYPE.CITY_PAGE,
		});
		const safetyBannerHeading = getSafetyBannerHeading(countryCode);
		const linkTexts = [strings.BREADCRUMB_HOME, cityDisplayName];
		const linkUrls = [getGlobalPageUrlAsPath({ paramLang }), ''];
		const linkHrefs = [getGlobalPageUrlHref({ paramLang }), ''];

		return (
			<CityPageWrapper className='feed-page-wrapper'>
				<HelmetUtilities {...helmetFunctions} />
				<BannerCarousel
					banners={banners}
					className='main-page-banner'
					pageType={PAGE_TYPE.CITY}
					isMobile
				/>
				<div className='feed-container search-feed-container'>
					<SearchBox
						currentPage={PAGE_TYPE.CITY}
						searchLocation={SEARCH_LOCATION.MID}
					/>
				</div>
				<Conditional if={!isDigitalExperienceCity}>
					<div className='feed-container no-padding-top'>
						<SafeBanner
							isMobile
							type={SAFETY_BANNERS_TYPE.CITY_PAGE}
							heading={safetyBannerHeading}
							description={safetyBannerDescription}
						/>
					</div>
				</Conditional>
				<div className='feed-container no-padding-top'>
					<HeadingSection>
						<Heading className='city-page-heading-container'>
							<LH2 className={'heading-text'}>
								{strings.formatString(
									isDigitalExperienceCity
										? strings.CTP_CFP_BESTSELLERS.title
										: strings.CTP_CFP_TOP_EXP_IN_CITY.title,
									cityDisplayName,
								)}
							</LH2>
						</Heading>
						<Link
							prefetch={false}
							as={`${
								paramLang && paramLang !== 'en'
									? `/${paramLang}`
									: ''
							}/tours/${getWebPathString(cityCode)}`}
							href={`${
								paramLang && paramLang !== 'en' ? '/[lang]' : ''
							}/tours/[city]`}
						>
							<a className='show-more'>
								<div className={'show-more-container-mobile'}>
									<LSpan className={'view-all-text'}>
										{strings.CMN_SEE_ALL}
									</LSpan>
									<ChevronRightSvg />
								</div>
							</a>
						</Link>
					</HeadingSection>
					<ProductCardGrid
						productIds={recommendedProductIds}
						showCityName={false}
						horizontal={true}
					/>
				</div>
				<TopAttractionSection
					lang={paramLang}
					cityCode={cityCode}
					cityName={cityDisplayName}
				/>
				<SpaceBlock />
				{this.showCategories()}
				<ThingsToDoSection
					cityDisplayName={cityDisplayName}
					cityCode={cityCode}
					lang={paramLang}
				/>
				<div className='feed-container no-top-padding'>
					<Heading className='feed-elements-heading'>
						<LH2 className={'heading-text'}>
							{strings.NEARBY_DESTINATION}
						</LH2>
					</Heading>
					<HorizontalCityCardList
						paramLang={paramLang}
						cityCodes={nearByCityCodes}
						citiesMap={citiesMap}
						imageInView={4}
						showViewAll={true}
						showChevron={true}
						isNearbyCities
					/>
				</div>
				<BreadCrumbContainer>
					<BreadCrumb
						linkTexts={linkTexts}
						linkUrls={linkUrls}
						linkHrefs={linkHrefs}
					/>
				</BreadCrumbContainer>
				<DownloadSection />
				<WhyHeadoutStrip />
			</CityPageWrapper>
		);
	}
}

const getBanners = (state, params) => {
	const placeHolderBanners = new List(
		BANNER_IMAGE_URLS_MOBILE.map(
			url =>
				new Banner({ imageUrl: url, redirectUrl: '', imageHtml: '' }),
		),
	);
	return getBannersfromStateUtils(state, params, placeHolderBanners);
};

const mapStateToProps = (state, ownProps) => {
	const { query, pathname, asPath } = ownProps.router;
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const paramLang = query.lang;
	const cityCode = getApiString(query.city);
	const categoryIds = getCategoryIdsByCityCode(state, cityCode) || new List();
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
		paramLang,
		citiesMap: getCitiesMap(state),
		categoryIds,
		cityCode,
		cityDisplayName,
		recommendedProductIds: getAvailableProductIds(
			state,
			recommendedProductIds,
		),
		banners: getBanners(state, `platform=${BANNERS_PLATFORM.MOBILE}`),
		host: getHost(state),
		isDigitalExperienceCity: isDigitalExperienceCity(state),
		cityCodes: getDiscoverableCityCodes(state),
		nearByCityCodes: getNearByCityCodes(state),
		countryCode: getCurrentCountryCode(state),
	};
};

const mapDispatchToProps = (dispatch, ownProps) => ({
	onMountDispatch({ cityCode }) {
		dispatch(changeCity({ cityCode }));
		dispatch(changePage(PAGE_TYPE.CITY));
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
				params: `platform=${BANNERS_PLATFORM.MOBILE}`,
			}),
		);
	},
	onCityChange({ cityCode }) {
		dispatch(
			fetchCategoryFeed({
				cityCode,
				lang: ownProps.router.query.lang,
			}),
		);
		dispatch(changeCity({ cityCode }));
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
				params: `platform=${BANNERS_PLATFORM.MOBILE}`,
			}),
		);
	},
});

const mergeProps = (stateProps, dispatchProps, ownProps) => {
	const onMountDispatch = ({ cityCode, cookies }) => {
		const { host } = stateProps;
		const redirectUrl = getWhitelistedCategoryUrl({ host });
		if (redirectUrl) {
			Router.replace('/category/[id]', redirectUrl);
		}
		dispatchProps.onMountDispatch({ cityCode, cookies });
	};

	return {
		...ownProps,
		...stateProps,
		...dispatchProps,
		onMountDispatch,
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
