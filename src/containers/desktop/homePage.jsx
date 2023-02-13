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
import BannerCarousel from 'Components/desktop/bannerCarousel';
import WishlistModal from 'Components/desktop/wishlistModal';
import TopAttractionSection from 'Components/desktop/topAttractionSection';
import PartnersSection from 'Components/common/partnersSection';
import ThingsToDoSection from 'Components/common/thingsToDoSection';
import DownloadAppSection from 'Components/desktop/downloadAppSection';
import Conditional from 'Components/common/conditional';
import WanderFestBanner from 'Components/common/wanderFestBanner';

const UniversalSearchStrip = dynamic(() =>
	import('Components/common/universalSearchStrip'),
);

/* Utils */
import {
	mapDispatchToProps,
	mapStateToProps,
	sendHomePageViewEvent,
} from 'Utils/homePage';
import HelmetUtilities from 'Utils/helmetUtils';
import { getExitIntentConfiguration, trackEvent } from 'Utils/analytics';
import { getSearchAdoptionExperimentVariant } from 'Utils/experiments/experimentUtils';

/* Constants */
import { ANALYTICS_EVENTS, HOME_PAGE } from 'Constants/analytics';
import { VARIANTS } from 'Constants/experiments';
import {
	BANNERS_PLATFORM,
	GLOBAL_CITY_CODE,
	HSID_DEFAULT_VALUE,
	SEARCH_LOCATION,
} from 'Constants/constants';
import { strings } from 'Constants/strings';
import { WFDwebLogo } from 'Assets/svg/wanderFest';

/* Styled Components */
const SpaceBlock = styled.div`
	height: ${props => props.space}rem;
`;

const StyledWFBannerContainer = styled.div`
	width: 100%;
	margin: 0rem auto 4rem;
	margin-top: ${({ $isExperiment }) => ($isExperiment ? '4rem' : '2rem')};
	max-width: 120rem;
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
	};

	state = {
		searchAdoptionExperimentVariant: null,
	};

	componentDidMount() {
		sendHomePageViewEvent();
		exitIntentDetector(false, getExitIntentConfiguration({}));
		this.getSearchExperimentVariant();
	}

	componentDidUpdate() {
		this.getSearchExperimentVariant();
	}

	getSearchExperimentVariant = () => {
		const { searchAdoptionExperimentVariant } = this.state;
		const { hsid } = this.props;

		if (hsid !== HSID_DEFAULT_VALUE && !searchAdoptionExperimentVariant) {
			const variant = getSearchAdoptionExperimentVariant({
				hsid,
				noTrack: true,
			});
			this.setState({ searchAdoptionExperimentVariant: variant });
		}
	};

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
		} = this.props;
		const { searchAdoptionExperimentVariant } = this.state;

		if (inTransition) return null;

		const { query } = location;

		const { lang } = query;
		const isControl =
			searchAdoptionExperimentVariant ===
			VARIANTS.SEARCH_ADOPTION_CONTROL;

		return (
			<div className='feed-page-wrapper'>
				<HelmetUtilities {...helmetFunctions} />
				<BannerCarousel
					bannerParams={`platform=${BANNERS_PLATFORM.DESKTOP}`}
					trackClick={this.trackBannerClick}
					searchBarProps={{
						searchLocation: SEARCH_LOCATION.MID,
						location,
						lang,
						searchAdoptionExperimentVariant,
						setFetchNearbyCities,
						handleSearchBarDropdown,
						searchBarDropdownStatus,
						autoScrollOnFocus: true,
					}}
				/>
				<Conditional if={isControl}>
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
				</Conditional>
				<StyledWFBannerContainer $isExperiment={!isControl}>
					<WanderFestBanner logo={<WFDwebLogo />} />
				</StyledWFBannerContainer>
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
