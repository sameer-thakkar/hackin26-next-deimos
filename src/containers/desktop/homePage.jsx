/* Node Modules */
import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import exitIntentDetector from 'ouibounce';
import styled from 'styled-components';
import dynamic from 'next/dynamic';

/* Components/Containers */
import withCookies from 'HOC/withCookies';
import CityCardList from 'Components/common/cityCardListV2';
import ProductCardList from 'Components/common/productCardList';
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import ViewAllLink from 'Components/desktop/viewAllLink';
import UniversalSearchStrip from 'Components/common/universalSearchStrip';
import BannerCarousel from 'Components/desktop/bannerCarousel';
import WishlistModal from 'Components/desktop/wishlistModal';
import TopAttractionSection from 'Components/desktop/topAttractionSection';
import PartnersSection from 'Components/common/partnersSection';
import ThingsToDoSection from 'Components/common/thingsToDoSection';
import DownloadAppSection from 'Components/desktop/downloadAppSection';
import HolidayBanner from 'Components/common/holidayBanner';
import Conditional from 'Components/common/conditional';

/* Constants */
import {
	BANNERS_PLATFORM,
	GLOBAL_CITY_CODE,
	PAGE_TYPE,
	SEARCH_LOCATION,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

/* Utils */
import {
	mapDispatchToProps,
	mapStateToProps,
	sendHomePageViewEvent,
} from 'Utils/homePage';
import HelmetUtilities from 'Utils/helmetUtils';
import { getExitIntentConfiguration, trackEvent } from 'Utils/analytics';
import { ANALYTICS_EVENTS, HOME_PAGE } from 'Constants/analytics';

/* Styled Components */
const SpaceBlock = styled.div`
	height: ${props => props.space}rem;
`;

class HomePage extends React.Component {
	static propTypes = {
		citiesMap: PropTypes.object,
		bannerImages: PropTypes.array,
		bannerImageClickUrls: PropTypes.array,
		inTransition: PropTypes.bool,
		user: PropTypes.object,
		cookies: PropTypes.object,
		host: PropTypes.string,
		handleSearchBarDropdown: PropTypes.func,
		countryCode: PropTypes.string,
		holidayCouponCode: PropTypes.string,
	};

	componentDidMount() {
		sendHomePageViewEvent();
		exitIntentDetector(false, getExitIntentConfiguration({}));
	}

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
			host,
			inTransition,
			headoutPicksProductIds,
			cookies,
			location,
			helmetFunctions,
			setFetchNearbyCities,
			handleSearchBarDropdown,
			searchBarDropdownStatus,
			holidayCouponCode,
		} = this.props;

		if (inTransition) return null;

		const { query } = location;

		const { lang } = query;

		return (
			<div className='feed-page-wrapper'>
				<HelmetUtilities {...helmetFunctions} />
				<BannerCarousel
					bannerParams={`platform=${BANNERS_PLATFORM.DESKTOP}`}
					trackClick={this.trackBannerClick}
				/>
				<UniversalSearchStrip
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
				<HolidayBanner
					className='core-column-container'
					couponCode={holidayCouponCode}
					query={query}
					currentPage={PAGE_TYPE.HOME}
				/>
				<div className='core-column-container'>
					<FeedSectionHeader
						title={strings.HOME_PAGE.CITIES_HEADING}
						onScrollIntoView={this.trackSectionViews(
							1,
							HOME_PAGE.TOP_DESTINATIONS,
						)}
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
						renderImagesInServer
						isHomePage
						paramLang={lang}
					/>
				</div>
				<div className='core-column-container'>
					<FeedSectionHeader
						onScrollIntoView={this.trackSectionViews(
							2,
							HOME_PAGE.TOP_RECOMMENDATIONS,
						)}
						title={strings.CTP_CFP_HEADOUT_PICKS.title}
					/>
					<ProductCardList
						productIds={headoutPicksProductIds}
						showCityName
						className='home-page'
						listNameInAnalytics='Headout Picks'
					/>
				</div>
				<TopAttractionSection
					lang={lang}
					isGlobalHomePage
					cityCode={GLOBAL_CITY_CODE}
					isHomePage
					onScrollIntoView={this.trackSectionViews(
						3,
						HOME_PAGE.TOP_THINGS_TO_DO_WORLDWIDE,
					)}
				/>
				<PartnersSection
					onScrollIntoView={this.trackSectionViews(
						4,
						HOME_PAGE.BEST_PARTNERS,
					)}
				/>
				<ThingsToDoSection
					isGlobalHomePage
					cityCode={GLOBAL_CITY_CODE}
					lang={lang}
					onScrollIntoView={this.trackSectionViews(
						5,
						HOME_PAGE.BROWSE_BY_THEMES,
					)}
				/>
				<SpaceBlock space={6} />
				<DownloadAppSection isMid={true} />
				<WishlistModal />
			</div>
		);
	}
}

const connectPage = connect(mapStateToProps, mapDispatchToProps);

const createHomePage = comp => connectPage(comp);

export default createHomePage(withCookies(HomePage));
