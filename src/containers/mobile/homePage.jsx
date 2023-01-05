/* Node Modules */
import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';

/* Components/Containers */
import BannerCarousel from 'Components/mobile/bannerCarousel';
import SearchBox from 'Components/common/searchBox';
import HorizontalCityCardList from 'Components/mobile/horizontalCityCardList';
import PageLoader from 'Components/common/pageLoader';
import Heading from 'Components/common/heading';
import LH2 from 'Components/common/localizedTags/localizedHeading2';
import ProductCardGrid from 'Components/mobile/productCardGrid';
import TopAttractionSection from 'Components/mobile/topAttractionSection';
import PartnersSection from 'Components/common/partnersSection';
import ThingsToDoSection from 'Components/common/thingsToDoSection';
import DownloadSection from 'Components/mobile/downloadSection';
import WhyHeadoutStrip from 'Components/mobile/whyHeadoutStrip';
import HolidayBanner from 'Components/common/holidayBanner';
import Conditional from 'Components/common/conditional';

/* Utilities */
import {
	mapDispatchToProps,
	mapStateToProps,
	sendHomePageViewEvent,
} from 'Utils/homePage';
import HelmetUtilities from 'Utils/helmetUtils';
import { trackEvent } from 'Utils/analytics';

/* Constants */
import {
	BANNER_IMAGE_URLS_MOBILE,
	GLOBAL_CITY_CODE,
	PAGE_TYPE,
	SEARCH_LOCATION,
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
	padding: 0 2.4em;
	margin-bottom: 2.4em;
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

const HolidayBannerContainer = styled.div`
	margin-left: 2.4em;
	margin-bottom: 4.8em;
`;

class HomePage extends React.Component {
	static propTypes = {
		paramLang: PropTypes.string,
		host: PropTypes.string,
	};

	componentDidMount() {
		sendHomePageViewEvent();
		window.scrollTo({
			top: 0,
			left: 0,
			behavior: 'smooth',
		});
	}

	getBanners = () =>
		BANNER_IMAGE_URLS_MOBILE.map(url => ({
			imageUrl: url,
			redirectUrl: '',
			imageHtml: '',
		}));

	trackBannerClick = () => {
		trackEvent({
			eventName: 'Home Page Banner Clicked',
		});
	};

	render() {
		const {
			paramLang,
			cityCodes,
			citiesMap,
			helmetFunctions,
			headoutPicksProductIds,
			holidayCouponCode,
		} = this.props;

		if (!citiesMap) return <PageLoader />;

		return (
			<HomePageWrapper className='feed-page-wrapper'>
				<HelmetUtilities {...helmetFunctions} />
				<BannerCarousel
					banners={this.getBanners()}
					className='main-page-banner'
					pageType={PAGE_TYPE.HOME}
					isMobile
					trackClick={this.trackBannerClick}
				/>
				<div className='feed-container search-feed-container'>
					<SearchBox
						currentPage={PAGE_TYPE.HOME}
						searchLocation={SEARCH_LOCATION.MID}
					/>
				</div>
				<Conditional if={holidayCouponCode}>
					<div className='feed-container no-top-padding'>
						<HolidayBannerContainer>
							<HolidayBanner couponCode={holidayCouponCode} />
						</HolidayBannerContainer>
					</div>
				</Conditional>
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
				<PartnersSection />
				<ThingsToDoSection
					isGlobalHomePage
					cityCode={GLOBAL_CITY_CODE}
					lang={paramLang}
				/>
				<DownloadSection />
				<WhyHeadoutStrip />
			</HomePageWrapper>
		);
	}
}

const connectPage = connect(mapStateToProps, mapDispatchToProps);

const createHomePage = comp => connectPage(comp);

export default createHomePage(HomePage);
