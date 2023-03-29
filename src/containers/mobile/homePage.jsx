/* Node Modules */
import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';
import dynamic from 'next/dynamic';

/* Components/Containers */
import BannerCarousel from 'Components/mobile/bannerCarousel';
import HorizontalCityCardList from 'Components/mobile/horizontalCityCardList';
import PageLoader from 'Components/common/pageLoader';
import Heading from 'Components/common/heading';
import LH2 from 'Components/common/localizedTags/localizedHeading2';
import RevampedProductCardGrid from 'Components/mobile/revampedProductCardGrid';
import TopAttractionSection from 'Components/mobile/topAttractionSection';
import ThingsToDoSection from 'Components/common/thingsToDoSection';
import DownloadSection from 'Components/mobile/downloadSection';
import WhyHeadoutStrip from 'Components/mobile/whyHeadoutStrip';
import WhyHeadoutSection from 'Components/common/globalHeadoutPerksSection';
import Conditional from 'Components/common/conditional';
const ReviewsSection = dynamic(
	() => import('Components/mobile/globalReviewSection'),
	{
		ssr: false,
	},
);
const PartnersSection = dynamic(
	() => import('Components/common/partnersSection'),
	{
		ssr: false,
	},
);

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
import { ANALYTICS_EVENTS, HOME_PAGE } from 'Constants/analytics';
import { TrackScrollIntoView } from 'Components/common/trackInViewWrapper';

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
			eventName: ANALYTICS_EVENTS.HOME_PAGE.BANNER_CLICKED,
		});
	};

	trackSectionViews = (index, sectionName) => {
		return () =>
			trackEvent({
				eventName: ANALYTICS_EVENTS.HOME_PAGE.SECTION_VIEWED,
				Ranking: index,
				Section: sectionName,
			});
	};

	render() {
		const {
			paramLang,
			cityCodes,
			citiesMap,
			helmetFunctions,
			headoutPicksProductIds,
			location,
			setFetchNearbyCities,
			handleSearchBarDropdown,
			searchBarDropdownStatus,
		} = this.props;

		if (!citiesMap) return <PageLoader />;
		const { query } = location;
		const { lang } = query;
		return (
			<HomePageWrapper className='feed-page-wrapper'>
				<HelmetUtilities {...helmetFunctions} />
				<BannerCarousel
					banners={this.getBanners()}
					className='main-page-banner'
					pageType={PAGE_TYPE.HOME}
					isMobile
					trackClick={this.trackBannerClick}
					searchBarProps={{
						searchLocation: SEARCH_LOCATION.LEFT,
						location,
						lang,
						setFetchNearbyCities,
						handleSearchBarDropdown,
						searchBarDropdownStatus,
						autoScrollOnFocus: true,
					}}
				/>
				<div id='home-page-content' />
				<WhyHeadoutSection />
				<TrackScrollIntoView
					callback={this.trackSectionViews(
						1,
						HOME_PAGE.TOP_DESTINATIONS,
					)}
				>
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
				</TrackScrollIntoView>
				<TrackScrollIntoView
					callback={this.trackSectionViews(
						2,
						HOME_PAGE.TOP_RECOMMENDATIONS,
					)}
				>
					<div className='feed-container no-top-padding'>
						<Heading className='feed-elements-heading headout-picks-title'>
							<LH2 className={'heading-text'}>
								{strings.CTP_CFP_HEADOUT_PICKS.title}
							</LH2>
						</Heading>
						<RevampedProductCardGrid
							productIds={headoutPicksProductIds}
							showCityName={false}
							horizontal={true}
						/>
					</div>
				</TrackScrollIntoView>
				<TopAttractionSection
					lang={paramLang}
					isGlobalHomePage
					cityCode={GLOBAL_CITY_CODE}
					onScrollIntoView={this.trackSectionViews(
						3,
						HOME_PAGE.TOP_THINGS_TO_DO_WORLDWIDE,
					)}
				/>
				<Conditional if={!lang || lang === 'en'}>
					<ReviewsSection
						lang={lang}
						onScrollIntoView={this.trackSectionViews(
							4,
							HOME_PAGE.REVIEWS,
						)}
					/>
				</Conditional>
				<PartnersSection
					onScrollIntoView={this.trackSectionViews(
						5,
						HOME_PAGE.BEST_PARTNERS,
					)}
					isMobile={true}
				/>
				<ThingsToDoSection
					isGlobalHomePage
					cityCode={GLOBAL_CITY_CODE}
					lang={paramLang}
					onScrollIntoView={this.trackSectionViews(
						6,
						HOME_PAGE.BROWSE_BY_THEMES,
					)}
					isMobile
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
