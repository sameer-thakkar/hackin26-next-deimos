/* Node Modules */
import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { List, Map } from 'immutable';
import styled from 'styled-components';
import Router, { withRouter } from 'next/router';
/* Actions/Thunks */
import withCookies from 'HOC/withCookies';
import { changeCity } from 'Actions/city';
import { fetchBanners } from 'Thunks/banner';
import { fetchCityFeed } from 'Thunks/feed';
import { fetchProductList } from 'Thunks/productList';
import { changePage } from 'Actions/page';
import { updateUserAttributes } from 'Actions/user';
/* Utilities */
import { getTitleForCity } from 'Utils/citiesFeedPage';
import { getApiString, getWebPathString } from 'Utils/urlUtils';
import Banner from 'Models/banner';
import { getTopProductIds, trackPageView } from 'Utils/analytics';
import {
	getAvailableProductIds,
	getBanners as getBannersfromStateUtils,
	getCategoryMap,
	getCitiesMap,
	getDiscoverableCityCodes,
	getHost,
	getSuperCategoryIdsByCityCode,
	isDigitalExperienceCity,
} from 'Utils/stateUtils';
import HelmetUtilities from 'Utils/helmetUtils';
import { getWhitelistedCategoryUrl } from 'Utils/categoryUtils';
/* Components/Containers */
import ProductCardGrid from 'Components/mobile/productCardGrid';
import BannerCarousel from 'Components/mobile/bannerCarousel';
import CircularCategoryList from 'Components/mobile/circularCategoryList';
import CategoryCardList from 'Components/mobile/categoryCardList';
import LinkBarList from 'Components/mobile/linkBarList';
import SearchBox from 'Components/common/searchBox';
import Heading from 'Components/common/heading';
import ExpandedCategory from 'Components/mobile/expandedCategory';
import LH2 from 'Components/common/localizedTags/localizedHeading2';
import Conditional from 'Components/common/conditional';
import SafeBanner from 'Components/common/safeBanner';
import HorizontalCityCardList from 'Components/mobile/horizontalCityCardList';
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
/* Typography */
import fonts from 'Static/typography/fonts';
import colors from 'Static/typography/colors';

/* Styled Components */
const TopCitiesContainer = styled.div`
	margin-top: 2em;
`;

const StyledHeading = styled.div`
	padding: 0 1.6em;
	margin-bottom: 1.6em;
	h2 {
		font-size: 1.6em;
		font-family: ${fonts.GRAPHIK};
		font-weight: ${fonts.FONT_WEIGHT.SEMI_BOLD};
		color: ${colors.GREY['44']};
		line-height: 1.5em;
	}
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
		host: PropTypes.string.isRequired,
		isDigitalExperienceCity: PropTypes.bool.isRequired,
	};

	componentDidMount() {
		const { cityCode, onMountDispatch } = this.props;
		onMountDispatch({ cityCode });
		this.updateDocumentTitle();
		this.sendAnalyticsEvents();
		window.scrollTo({
			top: 0,
			left: 0,
			behavior: 'smooth',
		});
	}

	componentDidUpdate(prevProps) {
		const { cityCode, onCityChange, trendingProductIds } = this.props;
		this.updateDocumentTitle();
		if (cityCode !== prevProps.cityCode) {
			onCityChange({ cityCode });
		}
		if (!prevProps.trendingProductIds.equals(trendingProductIds)) {
			this.sendAnalyticsEvents();
		}
	}

	showCategories = () => {
		const { categoryIds, categoryMap, paramLang } = this.props;
		return categoryIds
			.slice(0, 6)
			.filter(categoryId => categoryMap.has(categoryId))
			.map(categoryId => (
				<ExpandedCategory
					paramLang={paramLang}
					categoryId={categoryId}
					key={categoryId}
					className='feed-container'
					gridClassName={this.componentName}
				/>
			))
			.toArray();
	};

	sendAnalyticsEvents = () => {
		const { cityDisplayName, trendingProductIds } = this.props;
		const top10Products = getTopProductIds(trendingProductIds);
		updateUserAttributes({ lastCityViewed: cityDisplayName });
		trackPageView({
			pageType: PAGE_TYPE.CITY,
			...(Array.isArray(top10Products) &&
				top10Products.length && { 'Top 10 Products': top10Products }),
		});
	};

	updateDocumentTitle = () => {
		const { cityDisplayName } = this.props;
		document.title = cityDisplayName
			? getTitleForCity(cityDisplayName) || document.title
			: document.title;
	};

	componentName = 'cities-page';

	render() {
		const {
			citiesMap,
			paramLang,
			cityDisplayName,
			cityCode,
			categoryMap,
			bestSellerProductIds,
			categoryIds,
			banners,
			trendingProductIds,
			recommendedProductIds,
			helmetFunctions,
			isDigitalExperienceCity,
			cityCodes,
		} = this.props;
		if (!citiesMap) return null;
		return (
			<div className='feed-page-wrapper'>
				<HelmetUtilities {...helmetFunctions} />
				<BannerCarousel
					banners={banners}
					className='main-page-banner'
					pageType={PAGE_TYPE.CITY}
				/>
				<div className='feed-container search-feed-container'>
					<SearchBox
						currentPage={PAGE_TYPE.CITY}
						searchLocation={SEARCH_LOCATION.MID}
					/>
				</div>
				<div className='feed-container no-top-padding'>
					<CircularCategoryList
						categoryMap={categoryMap}
						paramLang={paramLang}
						categoryIds={categoryIds}
						imagesInView={4}
					/>
				</div>
				<Conditional if={!isDigitalExperienceCity}>
					<div className='feed-container'>
						<SafeBanner
							isMobile
							type={SAFETY_BANNERS_TYPE.CITY_PAGE}
							heading={strings.SAFE_EXPERIENCE.HEADING}
							description={
								strings.SAFE_EXPERIENCE.GENERAL_DESCRIPTION
							}
						/>
					</div>
				</Conditional>
				<div className='feed-container'>
					<Heading
						headingDesc={
							strings.CTP_CFP_TOP_EXP_IN_CITY.description
						}
						className='feed-elements-heading'
					>
						<LH2>
							{strings.formatString(
								isDigitalExperienceCity
									? strings.CTP_CFP_BESTSELLERS.title
									: strings.CTP_CFP_TOP_EXP_IN_CITY.title,
								cityDisplayName,
							)}
						</LH2>
					</Heading>
					<ProductCardGrid
						productIds={recommendedProductIds}
						showCityName={false}
						showMoreText={strings.CMN_SEE_ALL}
						showMoreLink={`${
							paramLang && paramLang !== 'en'
								? `/${paramLang}`
								: ''
						}/tours/${getWebPathString(cityCode)}?sort-type=${
							SORT_TYPE.TRENDING
						}`}
						showMoreLinkHref={`${
							paramLang && paramLang !== 'en' ? '/[lang]' : ''
						}/tours/[city]?sort-type=${SORT_TYPE.TRENDING}`}
						horizontal={true}
					/>
					<LinkBarList
						links={[
							{
								displayName: strings.CTP_CFP_TOP_TEN_EXP,
								imageSvg:
									"<svg x='0px' y='0px' viewBox='0 0 42 31'><g id='Default-Pages'><g id='Feed-Page' transform='translate(-61.000000, -2091.000000)'><g id='Top-10-Attractions' transform='translate(42.000000, 2041.000000)'><g id='Camera-Icon' transform='translate(19.000000, 50.000000)'><path d='M38.6478873,4.87962963 L31.7464789,4.87962963 L27.7042254,0.956790123 L27.6549264,0.956790123 L27.6056338,0.956790123 C27.3427209,0.637856 26.9976536,0.398661531 26.5704257,0.239194469 C26.1431914,0.0797335309 25.6995326,0 25.2394366,0 L16.8591549,0 C16.3990589,0 15.9554001,0.0956790123 15.5281722,0.287037037 C15.1009379,0.478395062 14.7230089,0.733535012 14.3943662,1.05246914 L10.4507042,4.87962963 L3.35211268,4.87962963 C2.89201668,4.87962963 2.44835912,4.95936316 2.02112676,5.11883022 C1.5938944,5.27829116 1.24882776,5.51748563 0.985915493,5.83641975 C0.657275313,6.15535388 0.410798963,6.50617284 0.246478873,6.88888889 C0.0821587831,7.27160494 0,7.68621195 0,8.13271605 L0,27.7469136 C0,28.1934177 0.0821587831,28.6080229 0.246478873,28.9907407 C0.410798963,29.3734586 0.657275313,29.7242782 0.985915493,30.0432099 C1.24882776,30.3621416 1.5938944,30.6013366 2.02112676,30.7608025 C2.44835912,30.9202683 2.89201668,31 3.35211268,31 L38.6478873,31 C39.1079833,31 39.5516421,30.9202683 39.9788764,30.7608025 C40.4061043,30.6013366 40.7511716,30.3621416 41.0140845,30.0432099 C41.3427272,29.7242782 41.5892029,29.3734586 41.7535243,28.9907407 C41.9178393,28.6080229 42,28.1934177 42,27.7469136 L42,8.13271605 C42,7.68621195 41.9178393,7.27160494 41.7535243,6.88888889 C41.5892029,6.50617284 41.3427272,6.15535388 41.0140845,5.83641975 C40.7511716,5.51748563 40.4061043,5.27829116 39.9788764,5.11883022 C39.5516421,4.95936316 39.1079833,4.87962963 38.6478873,4.87962963 Z M40.3239437,27.7469136 C40.3239437,28.1934177 40.1596286,28.5761301 39.8309859,28.8950617 C39.5023432,29.2139934 39.1079833,29.3734568 38.6478873,29.3734568 L3.35211268,29.3734568 C2.89201668,29.3734568 2.49765426,29.2139934 2.16901408,28.8950617 C1.8403739,28.5761301 1.67605634,28.1934177 1.67605634,27.7469136 L1.67605634,8.13271605 C1.67605634,7.68621195 1.8403739,7.30350202 2.16901408,6.9845679 C2.49765426,6.66563378 2.89201668,6.50617284 3.35211268,6.50617284 L11.1408451,6.50617284 L13.7042254,4.01851852 L13.7042254,4.20987654 L15.6760563,2.20061728 C15.8075096,2.00925926 15.9882619,1.8657438 16.2183067,1.77005867 C16.4483579,1.67437965 16.6619718,1.62654321 16.8591549,1.62654321 L25.2394366,1.62654321 C25.5023495,1.62654321 25.7323944,1.67437965 25.9295775,1.77005867 C26.1267606,1.8657438 26.2910819,1.9773683 26.4225352,2.10493827 L30.9577465,6.50617284 L38.6478873,6.50617284 C39.1079833,6.50617284 39.5023432,6.66563378 39.8309859,6.9845679 C40.1596286,7.30350202 40.3239437,7.68621195 40.3239437,8.13271605 L40.3239437,27.7469136 Z M21,9.01969039 C19.8427847,9.01969039 18.7579045,9.230258 17.7453385,9.65139321 C16.7327725,10.0725284 15.8648697,10.6691321 15.1416093,11.4412179 C14.3460208,12.1431121 13.731256,12.9853758 13.2973011,13.9680291 C12.8633463,14.9506824 12.6463688,16.0035137 12.6463688,17.1265432 C12.6463688,18.2495727 12.8633463,19.302404 13.2973011,20.2850573 C13.731256,21.2677106 14.3460208,22.1099743 15.1416093,22.8118686 C15.8648697,23.5839543 16.7327725,24.180558 17.7453385,24.6016932 C18.7579045,25.0228284 19.8427847,25.233396 21,25.233396 C22.1572153,25.233396 23.2420955,25.0228284 24.2546615,24.6016932 C25.2672275,24.180558 26.1351303,23.5839543 26.8583907,22.8118686 C27.6539792,22.1099743 28.268744,21.2677106 28.7026989,20.2850573 C29.1366537,19.302404 29.3536312,18.2495727 29.3536312,17.1265432 C29.3536312,16.0035137 29.1366537,14.9506824 28.7026989,13.9680291 C28.268744,12.9853758 27.6539792,12.1431121 26.8583907,11.4412179 C26.1351303,10.6691321 25.2672275,10.0725284 24.2546615,9.65139321 C23.2420955,9.230258 22.1572153,9.01969039 21,9.01969039 Z M21,23.4435714 C20.1320833,23.4435714 19.3003481,23.2681029 18.5047595,22.9171524 C17.709171,22.5662019 17.022085,22.109981 16.4434739,21.5484629 C15.8648628,20.9869448 15.3947543,20.3201564 15.0331206,19.5480707 C14.6714869,18.775985 14.490677,17.9688204 14.490677,17.1265432 C14.490677,16.284266 14.6714869,15.4771015 15.0331206,14.7050157 C15.3947543,13.93293 15.8648628,13.2661416 16.4434739,12.7046235 C17.022085,12.1431054 17.709171,11.6868846 18.5047595,11.3359341 C19.3003481,10.9849836 20.1320833,10.809515 21,10.809515 C21.8679167,10.809515 22.6996519,10.9849836 23.4952405,11.3359341 C24.290829,11.6868846 24.977915,12.1431054 25.5565261,12.7046235 C26.1351372,13.2661416 26.6052457,13.93293 26.9668794,14.7050157 C27.3285131,15.4771015 27.509323,16.284266 27.509323,17.1265432 C27.509323,17.9688204 27.3285131,18.775985 26.9668794,19.5480707 C26.6052457,20.3201564 26.1351372,20.9869448 25.5565261,21.5484629 C24.977915,22.109981 24.290829,22.5662019 23.4952405,22.9171524 C22.6996519,23.2681029 21.8679167,23.4435714 21,23.4435714 Z'></path></g></g></g></g></svg>", // eslint-disable-line
								clickUrl: `${
									paramLang && paramLang !== 'en'
										? `/${paramLang}`
										: ''
								}/tours/${getWebPathString(
									cityCode,
								)}?tags=featured`,
								clickUrlHref: `${
									paramLang && paramLang !== 'en'
										? '/[lang]'
										: ''
								}/tours/[city]?tags=featured`,
							},
							{
								displayName: strings.CTP_CFP_THIS_WEEK_ONLY,
								imageSvg:
									"<svg x='0px' y='0px' viewBox='0 0 34 35'><g id='Default-Pages'><g id='Feed-Page' transform='translate(-65.000000, -2222.000000)'><g id='This-Week-only' transform='translate(42.000000, 2175.000000)'><g id='Calendar-Icon' transform='translate(23.000000, 49.000000)'><path d='M0,-1.57560976 L0,32.4243902 L34,32.4243902 L34,-1.57560976 L0,-1.57560976 Z M32.5902439,-0.165853659 L32.5902439,6.2195122 L1.4097561,6.2195122 L1.4097561,-0.165853659 L32.5902439,-0.165853659 Z M1.4097561,31.0146341 L1.4097561,7.62926829 L32.5902439,7.62926829 L32.5902439,31.0146341 L1.4097561,31.0146341 Z M10.6146341,4.14634146 L12.7707317,4.14634146 L12.7707317,1.9902439 L10.6146341,1.9902439 L10.6146341,4.14634146 Z M21.2292683,4.14634146 L23.3853659,4.14634146 L23.3853659,1.9902439 L21.2292683,1.9902439 L21.2292683,4.14634146 Z M12.1902439,12.6878049 C12.0796766,13.1300848 11.9552837,13.4617868 11.8170705,13.6829268 C11.6788627,13.9040668 11.4991888,14.0699205 11.2780488,14.1804878 C11.0569088,14.2910551 10.7943081,14.3601617 10.4902412,14.3878022 C10.1861797,14.415448 9.84065218,14.4569088 9.45365854,14.5121951 L9.20487805,14.5121951 L9.20487805,15.6731707 L11.9414634,15.6731707 L11.9414634,23.5512195 L13.4341463,23.5512195 L13.4341463,12.4390244 L12.1902439,12.4390244 L12.1902439,12.6878049 Z M20.4829268,16.004878 C20.1512195,16.004878 19.8333324,16.0601644 19.5292709,16.1707317 C19.2252041,16.281299 18.9349629,16.4195122 18.6585366,16.5853659 L19.1560976,14.0146341 L23.8,14.0146341 L23.8,12.604878 L17.995122,12.604878 L16.9170732,18.5756098 L18.1609756,18.5756098 L18.2439024,18.4926829 C18.4650424,18.1056893 18.7691039,17.815448 19.1560976,17.6219539 C19.5430912,17.4284544 19.95772,17.3317073 20.4,17.3317073 C20.7317073,17.3317073 21.0495944,17.4008139 21.3536612,17.5390217 C21.6577227,17.6772349 21.9203234,17.8569088 22.1414634,18.0780488 C22.3626034,18.2991888 22.5284571,18.5617895 22.6390244,18.865851 C22.7495917,19.1699178 22.804878,19.4878049 22.804878,19.8195122 C22.804878,20.1512195 22.7634173,20.4691066 22.6804905,20.7731734 C22.5975583,21.0772349 22.4455302,21.3674761 22.2243902,21.6439024 C22.0032503,21.8650424 21.7544751,22.0585366 21.4780488,22.2243902 C21.2016225,22.3902439 20.8699205,22.4731707 20.4829268,22.4731707 C20.1512195,22.4731707 19.847158,22.4178844 19.5707317,22.3073171 C19.2943054,22.1967497 19.0455302,22.0308961 18.8243902,21.8097561 C18.6032503,21.6439024 18.4373966,21.4227678 18.3268293,21.1463415 C18.2162619,20.8699152 18.1609756,20.5658537 18.1609756,20.2341463 L18.1609756,19.9853659 L16.6682927,19.9853659 L16.6682927,20.2341463 C16.6682927,20.7869936 16.7650398,21.2707291 16.9585339,21.6853632 C17.1520334,22.1000027 17.4146341,22.4731707 17.7463415,22.804878 C18.0780488,23.1365854 18.4650371,23.3853659 18.9073171,23.5512195 C19.349597,23.7170732 19.8471527,23.8 20.4,23.8 C20.9528473,23.8 21.4642232,23.6894327 21.9341437,23.4682927 C22.4040695,23.2471527 22.804878,22.9707317 23.1365854,22.6390244 C23.523579,22.3073171 23.8138203,21.9065085 24.0073197,21.436588 C24.2008139,20.9666622 24.297561,20.4552863 24.297561,19.902439 C24.297561,19.3495917 24.2146341,18.8243902 24.0487805,18.3268293 C23.8829268,17.8292683 23.6341463,17.4146341 23.302439,17.0829268 C22.9707317,16.7512195 22.5699231,16.4886188 22.0999973,16.2951246 C21.6300769,16.1016251 21.0910604,16.004878 20.4829268,16.004878 Z'></path></g></g></g></g></svg>", // eslint-disable-line
								clickUrl: `${
									paramLang && paramLang !== 'en'
										? `/${paramLang}`
										: ''
								}/tours/${getWebPathString(
									cityCode,
								)}?for-days=7`,
								clickUrlHref: `${
									paramLang && paramLang !== 'en'
										? '/[lang]'
										: ''
								}/tours/[city]?for-days=7`,
								className: 'week-date-add',
							},
						]}
					/>
				</div>
				<TopCitiesContainer className='feed-container'>
					<StyledHeading>
						<LH2>{strings.HOME_PAGE.CITIES_HEADING}</LH2>
					</StyledHeading>
					<HorizontalCityCardList
						paramLang={paramLang}
						cityCodes={cityCodes}
						citiesMap={citiesMap}
						imageInView={4}
						showViewAll={true}
						showChevron={true}
						cityFeedPage
					/>
				</TopCitiesContainer>
				<div className='feed-container'>
					<Heading
						headingDesc={strings.CTP_CFP_COLLECTIONS.description}
						className='feed-elements-heading'
					>
						<LH2>{strings.CTP_CFP_COLLECTIONS.title}</LH2>
					</Heading>
					<CategoryCardList
						paramLang={paramLang}
						categoryIds={categoryIds}
						categoryMap={categoryMap}
					/>
				</div>
				<div className='feed-container'>
					<Heading
						headingDesc={strings.CTP_CFP_BESTSELLERS.description}
						className='feed-elements-heading'
					>
						<LH2>{strings.CTP_CFP_BESTSELLERS.title}</LH2>
					</Heading>
					<ProductCardGrid
						productIds={bestSellerProductIds}
						showCityName={false}
						showMoreText={strings.CMN_SEE_ALL}
						showMoreLink={`${
							paramLang && paramLang !== 'en'
								? `/${paramLang}`
								: ''
						}/tours/${getWebPathString(cityCode)}?sort-type=${
							SORT_TYPE.POPULARITY
						}`}
						showMoreLinkHref={`${
							paramLang && paramLang !== 'en' ? '/[lang]' : ''
						}/tours/[city]?sort-type=${SORT_TYPE.POPULARITY}`}
						className={this.componentName}
						horizontal={true}
					/>
				</div>
				{this.showCategories()}
			</div>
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
	const paramLang = ownProps.router.query.lang;
	const cityCode = getApiString(ownProps.router.query.city);
	const categoryIds =
		getSuperCategoryIdsByCityCode(state, cityCode) || new List();
	const cityDisplayName = state.getIn([
		'city',
		'citiesMap',
		cityCode,
		'displayName',
	]);
	const trendingProductIds =
		state.getIn([
			'productList',
			cityCode,
			`sort-type=${SORT_TYPE.TRENDING}`,
			'productIdList',
		]) || new List();
	const bestSellerProductIds =
		state.getIn([
			'productList',
			cityCode,
			`sort-type=${SORT_TYPE.POPULARITY}`,
			'productIdList',
		]) || new List();
	const recommendedProductIds =
		state.getIn([
			'productList',
			cityCode,
			`sort-type=${SORT_TYPE.RECOMMENDED}`,
			'productIdList',
		]) || new List();

	return {
		paramLang,
		citiesMap: getCitiesMap(state),
		categoryIds,
		categoryMap: getCategoryMap(state) || new Map({}),
		cityCode,
		cityDisplayName,
		trendingProductIds: getAvailableProductIds(state, trendingProductIds),
		recommendedProductIds: getAvailableProductIds(
			state,
			recommendedProductIds,
		),
		bestSellerProductIds,
		banners: getBanners(state, `platform=${BANNERS_PLATFORM.MOBILE}`),
		host: getHost(state),
		isDigitalExperienceCity: isDigitalExperienceCity(state),
		cityCodes: getDiscoverableCityCodes(state),
	};
};

const mapDispatchToProps = (dispatch, ownProps) => ({
	onMountDispatch({ cityCode }) {
		dispatch(changeCity({ cityCode }));
		dispatch(changePage(PAGE_TYPE.CITY));
		// TODO: We should look forward to combine all these api calls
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
				params: `sort-type=${SORT_TYPE.TRENDING}`,
				lang: ownProps.router.query.lang,
			}),
		);
		dispatch(
			fetchProductList({
				cityCode,
				params: `sort-type=${SORT_TYPE.POPULARITY}`,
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
			fetchCityFeed({
				cityCode,
				depth: 1,
				lang: ownProps.router.query.lang,
			}),
		);
		dispatch(changeCity({ cityCode }));
		dispatch(
			fetchProductList({
				cityCode,
				params: `sort-type=${SORT_TYPE.TRENDING}`,
				lang: ownProps.router.query.lang,
			}),
		);
		dispatch(
			fetchProductList({
				cityCode,
				params: `sort-type=${SORT_TYPE.POPULARITY}`,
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
