/* Node Modules */
import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import styled from 'styled-components';
import { List, Map } from 'immutable';
import { getFontDetailsByLabel } from '@headout/aer';

/* Components/Containers */
import BannerCarousel from 'Components/mobile/bannerCarousel';
import SearchBox from 'Components/common/searchBox';
import Banner from 'Models/banner';
import HorizontalCityCardList from 'Components/mobile/horizontalCityCardList';
import PageLoader from 'Components/common/pageLoader';
import Heading from 'Components/common/heading';
import LH2 from 'Components/common/localizedTags/localizedHeading2';
import ProductCardGrid from 'Components/mobile/productCardGrid';
import TopAttractionSection from 'Components/mobile/topAttractionSection';
import SafeBanner from 'Components/common/safeBanner';
import ThingsToDoSection from 'Components/mobile/thingsToDoSection';

/* Utilities */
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
	GLOBAL_CITY_CODE,
	PAGE_TYPE,
	SAFETY_BANNERS_TYPE,
	SEARCH_LOCATION,
	SORT_TYPE,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

/* Typography */
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';

/* Styled Components */
const HomePageWrapper = styled.div`
	.view-all-text {
		${getFontDetailsByLabel(TYPE_LABELS.BUTTON_SMALL)};
		color: ${colors.GREY['44']};
	}

	.heading-text {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		color: ${colors.GREY['44']};
	}

	.heading-desc-text {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
		color: ${colors.GREY['66']};
	}
	.headout-picks-title {
		margin-top: 4.8em;
	}
`;

const StyledHeading = styled.div`
	padding: 0 1.6em;
	margin-bottom: 1.6em;
	max-width: 75%;
	h2 {
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	}
`;

const SpaceBlock = styled.div`
	width: 100vw;
	height: 2.4em;
`;

class HomePage extends React.Component {
	static propTypes = {
		paramLang: PropTypes.string,
		cityCodes: PropTypes.instanceOf(List),
		citiesMap: PropTypes.instanceOf(Map),
		categoryIds: PropTypes.instanceOf(List),
		categoryMap: PropTypes.instanceOf(Map),
		bestSellerProductIds: PropTypes.instanceOf(List),
		onMountDispatch: PropTypes.func,
		onUpdateDispatch: PropTypes.func,
		host: PropTypes.string,
	};

	componentDidMount() {
		const { onMountDispatch } = this.props;
		sendHomePageViewEvent();
		onMountDispatch();
		window.scrollTo({
			top: 0,
			left: 0,
			behavior: 'smooth',
		});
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

	render() {
		const {
			paramLang,
			cityCodes,
			citiesMap,
			helmetFunctions,
			headoutPicksProductIds,
			showFranceSafety,
		} = this.props;
		if (!citiesMap) return <PageLoader />;
		return (
			<HomePageWrapper className='feed-page-wrapper'>
				<HelmetUtilities {...helmetFunctions} />
				<BannerCarousel
					banners={this.getBanners()}
					className='main-page-banner'
					pageType={PAGE_TYPE.HOME}
				/>
				<div className='feed-container search-feed-container'>
					<SearchBox
						currentPage={PAGE_TYPE.HOME}
						searchLocation={SEARCH_LOCATION.MID}
					/>
				</div>
				<div className='feed-container no-top-padding'>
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
						isHomePage
					/>
				</div>
				<div className='feed-container'>
					<SafeBanner
						isMobile
						type={SAFETY_BANNERS_TYPE.CITY_PAGE}
						heading={
							showFranceSafety
								? strings.SAFE_EXPERIENCE.EU_HEADING
								: strings.SAFE_EXPERIENCE.HEADING
						}
						description={
							showFranceSafety
								? strings.SAFE_EXPERIENCE.EU_DESCRIPTION
								: strings.SAFE_EXPERIENCE.GENERAL_DESCRIPTION
						}
					/>
				</div>
				<div className='feed-container no-top-padding'>
					<Heading className='feed-elements-heading headout-picks-title'>
						<LH2 className={'heading-text'}>
							{strings.CTP_CFP_HEADOUT_PICKS.title}
						</LH2>
					</Heading>
					<ProductCardGrid
						productIds={headoutPicksProductIds}
						showCityName={false}
						horizontal={true}
					/>
				</div>
				<TopAttractionSection
					lang={paramLang}
					isGlobalHomePage
					cityCode={GLOBAL_CITY_CODE}
				/>
				<ThingsToDoSection
					isGlobalHomePage
					cityCode={GLOBAL_CITY_CODE}
					lang={paramLang}
				/>
				<SpaceBlock />
			</HomePageWrapper>
		);
	}
}

const connectPage = connect(mapStateToProps, mapDispatchToProps, mergeProps);

const createHomePage = comp => connectPage(comp);

export default createHomePage(HomePage);
