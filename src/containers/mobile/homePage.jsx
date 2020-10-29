/* Node Modules */
import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import styled from 'styled-components';
import { List, Map } from 'immutable';

/* Components */
import BannerCarousel from 'Components/mobile/bannerCarousel';
import SearchBox from 'Components/common/searchBox';
import Banner from 'Models/banner';
import HorizontalCityCardList from 'Components/mobile/horizontalCityCardList';
import PageLoader from 'Components/common/pageLoader';
import Heading from 'Components/common/heading';
import LH1 from 'Components/common/localizedTags/localizedHeading1';
import ProductCardGrid from 'Components/mobile/productCardGrid';
import CategoryCardList from 'Components/mobile/categoryCardList';
import EmergencyBanner from 'Components/common/emergencyBanner';
import SafeBanner from 'Components/common/safeBanner';

/* Utils */
import {
	mapDispatchToProps,
	mapStateToProps,
	mergeProps,
	sendHomePageViewEvent,
} from 'Utils/homePage';
import HelmetUtilities from 'Utils/helmetUtils';

/* Constants */
import {
	BANNER_IMAGE_URLS_MOBILE,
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
const StyledHeading = styled.div`
	padding: 0 1.6em;
	margin-bottom: 1.6em;
	h1 {
		font-size: 1.6em;
		font-family: ${fonts.GRAPHIK};
		font-weight: ${fonts.FONT_WEIGHT.SEMI_BOLD};
		color: ${colors.GREY['44']};
		line-height: 1.5em;
	}
`;

class HomePage extends React.Component {
	static propTypes = {
		paramLang: PropTypes.string,
		cityCodes: PropTypes.instanceOf(List).isRequired,
		citiesMap: PropTypes.instanceOf(Map).isRequired,
		categoryIds: PropTypes.instanceOf(List).isRequired,
		categoryMap: PropTypes.instanceOf(Map).isRequired,
		bestSellerProductIds: PropTypes.instanceOf(List).isRequired,
		onMountDispatch: PropTypes.func.isRequired,
		onUpdateDispatch: PropTypes.func.isRequired,
		host: PropTypes.string.isRequired,
	};

	componentDidMount() {
		const { onMountDispatch } = this.props;
		sendHomePageViewEvent();
		onMountDispatch();
	}

	getBanners = () =>
		new List(
			BANNER_IMAGE_URLS_MOBILE.map(
				url =>
					new Banner({
						imageUrl: url,
						redirectUrl: '',
						imageHtml: '',
					}),
			),
		);

	handleSearchFocus = () => {
		const top = this.searchContainer.offsetTop - 100;
		if (window) {
			window.scrollTo(0, top);
		}
	};

	render() {
		const {
			paramLang,
			cityCodes,
			citiesMap,
			categoryIds,
			categoryMap,
			bestSellerProductIds,
			helmetFunctions,
		} = this.props;
		if (!citiesMap) return <PageLoader />;
		return (
			<div className='feed-page-wrapper'>
				<HelmetUtilities {...helmetFunctions} />
				<EmergencyBanner isGlobalHomePage={true} />
				<BannerCarousel
					banners={this.getBanners()}
					className='main-page-banner'
					pageType={PAGE_TYPE.HOME}
				/>
				<div
					className='feed-container search-feed-container'
					ref={node => (this.searchContainer = node)}
				>
					<SearchBox
						currentPage={PAGE_TYPE.HOME}
						onFocusCallback={this.handleSearchFocus}
						searchLocation={SEARCH_LOCATION.MID}
					/>
				</div>
				<div className='feed-container no-top-padding'>
					<StyledHeading>
						<LH1>{strings.HOME_PAGE.CITIES_HEADING}</LH1>
					</StyledHeading>
					<HorizontalCityCardList
						paramLang={paramLang}
						cityCodes={cityCodes}
						citiesMap={citiesMap}
						imageInView={4}
						showViewAll={true}
						showChevron={true}
					/>
				</div>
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
				<div className='feed-container no-top-padding'>
					<Heading
						headingDesc={strings.CTP_CFP_HEADOUT_PICKS.description}
						className='feed-elements-heading'
					>
						<LH1>{strings.CTP_CFP_HEADOUT_PICKS.title}</LH1>
					</Heading>
					<ProductCardGrid
						productIds={bestSellerProductIds}
						showCityName={false}
						showMoreText={strings.CMN_SEE_ALL}
						showMoreLink={`${
							paramLang && paramLang !== 'en'
								? `/${paramLang}`
								: ''
						}/tours/new-york?sort-type=${SORT_TYPE.POPULARITY}`}
						showMoreLinkHref={`${
							paramLang && paramLang !== 'en' ? '/[lang]' : ''
						}/tours/[city]?sort-type=${SORT_TYPE.POPULARITY}`}
						horizontal={true}
					/>
				</div>
				<div className='feed-container'>
					<Heading
						headingDesc={strings.CTP_CFP_COLLECTIONS.description}
						className='feed-elements-heading'
					>
						<LH1>{strings.CTP_CFP_COLLECTIONS.title}</LH1>
					</Heading>
					<CategoryCardList
						paramLang={paramLang}
						categoryMap={categoryMap}
						categoryIds={categoryIds}
						showViewMore={false}
					/>
				</div>
			</div>
		);
	}
}

const connectPage = connect(mapStateToProps, mapDispatchToProps, mergeProps);

const createHomePage = comp => connectPage(comp);

export default createHomePage(HomePage);
