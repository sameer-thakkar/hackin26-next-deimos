import React from 'react';
import { connect } from 'react-redux';
import dynamic from 'next/dynamic';
// @ts-expect-error TS(7016): Could not find a declaration file for module 'ouib... Remove this comment to see the full error message
import exitIntentDetector from 'ouibounce';
import styled from 'styled-components';

import withCookies from 'HOC/withCookies';

import CityCardList from 'Components/common/cityCardListV2';
import Conditional from 'Components/common/conditional';
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import WhyHeadoutSection from 'Components/common/globalHeadoutPerksSection';
import ProductCardList from 'Components/common/productCardList';
import ThingsToDoSection from 'Components/common/thingsToDoSection';
import BannerCarousel from 'Components/desktop/bannerCarousel';
import DownloadAppSection from 'Components/desktop/downloadAppSection';
import RecentlyViewedProductList from 'Components/desktop/recentlyViewedListWrapper';
import TopAttractionSection from 'Components/desktop/topAttractionSection';
import ViewAllLink from 'Components/desktop/viewAllLink';
import WishlistModal from 'Components/desktop/wishlistModal';

import {
	getExitIntentConfiguration,
	trackEvent,
	trackSectionViews,
} from 'Utils/analytics';
import HelmetUtilities from 'Utils/helmetUtils';
import {
	mapDispatchToProps,
	mapStateToProps,
	sendHomePageViewEvent,
} from 'Utils/homePage';

import { ANALYTICS_EVENTS, HOME_PAGE } from 'Constants/analytics';
import {
	BANNERS_PLATFORM,
	GLOBAL_CITY_CODE,
	HOME_PAGE_CONTENT_START_ID,
	SEARCH_LOCATION,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

const ReviewsSection = dynamic(
	() => import('Components/desktop/globalReviewSection'),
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

/* Styled Components */
export const SpaceBlock = styled.div<{ space: number }>`
	height: ${props => props.space}rem;
`;

type HomePageProps = {
	citiesMap?: any;
	bannerImages?: any[];
	bannerImageClickUrls?: any[];
	inTransition?: boolean;
	user?: any;
	cookies?: any;
	host?: string;
	handleSearchBarDropdown?: (...args: any[]) => any;
	countryCode?: string;
};

class HomePage extends React.Component<HomePageProps> {
	componentDidMount() {
		sendHomePageViewEvent();
		// @ts-expect-error TS(2554): Expected 0 arguments, but got 1.
		exitIntentDetector(false, getExitIntentConfiguration({}));
	}

	trackBannerClick = () => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.HOME_PAGE.BANNER_CLICKED,
		});
	};

	render() {
		const {
			inTransition,
			// @ts-expect-error TS(2339): Property 'headoutPicksProductIds' does not exist o... Remove this comment to see the full error message
			headoutPicksProductIds,
			// @ts-expect-error TS(2339): Property 'location' does not exist on type 'Readon... Remove this comment to see the full error message
			location,
			// @ts-expect-error TS(2339): Property 'helmetFunctions' does not exist on type ... Remove this comment to see the full error message
			helmetFunctions,

			// @ts-expect-error TS(2339): Property 'setFetchNearbyCities' does not exist on ... Remove this comment to see the full error message
			setFetchNearbyCities,
			handleSearchBarDropdown,
			// @ts-expect-error TS(2339): Property 'searchBarDropdownStatus' does not exist ... Remove this comment to see the full error message
			searchBarDropdownStatus,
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
				<SpaceBlock id={HOME_PAGE_CONTENT_START_ID} space={6.4} />
				<WhyHeadoutSection />
				<SpaceBlock space={6.4} />
				<RecentlyViewedProductList
					lang={lang}
					showCityName
					className='home-page'
					onScrollIntoView={trackSectionViews(
						ANALYTICS_EVENTS.HOME_PAGE.SECTION_VIEWED,
						HOME_PAGE.RECENTLY_VIEWED,
					)}
					title={strings.CTP_CFP_RECENTLY_CHECKED}
				/>
				<div className='core-column-container'>
					<FeedSectionHeader
						title={strings.HOME_PAGE.CITIES_HEADING}
						onScrollIntoView={trackSectionViews(
							ANALYTICS_EVENTS.HOME_PAGE.SECTION_VIEWED,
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
						onScrollIntoView={trackSectionViews(
							ANALYTICS_EVENTS.HOME_PAGE.SECTION_VIEWED,
							HOME_PAGE.TOP_RECOMMENDATIONS,
						)}
						title={strings.CTP_CFP_HEADOUT_PICKS.title}
					/>
					<ProductCardList
						productIds={headoutPicksProductIds}
						showCityName
						className='home-page'
					/>
				</div>
				<TopAttractionSection
					lang={lang}
					isGlobalHomePage
					cityCode={GLOBAL_CITY_CODE}
					isHomePage
					onScrollIntoView={trackSectionViews(
						ANALYTICS_EVENTS.HOME_PAGE.SECTION_VIEWED,
						HOME_PAGE.TOP_THINGS_TO_DO_WORLDWIDE,
					)}
				/>
				<Conditional if={!lang || lang === 'en'}>
					<ReviewsSection
						lang={lang}
						onScrollIntoView={trackSectionViews(
							ANALYTICS_EVENTS.HOME_PAGE.SECTION_VIEWED,
							HOME_PAGE.REVIEWS,
						)}
					/>
				</Conditional>
				<PartnersSection
					onScrollIntoView={trackSectionViews(
						ANALYTICS_EVENTS.HOME_PAGE.SECTION_VIEWED,
						HOME_PAGE.BEST_PARTNERS,
					)}
				/>
				<ThingsToDoSection
					// @ts-expect-error TS(2322): Type '{ isGlobalHomePage: true; cityCode: string; ... Remove this comment to see the full error message
					isGlobalHomePage
					cityCode={GLOBAL_CITY_CODE}
					lang={lang}
					onScrollIntoView={trackSectionViews(
						ANALYTICS_EVENTS.HOME_PAGE.SECTION_VIEWED,
						HOME_PAGE.BROWSE_BY_THEMES,
					)}
				/>
				<SpaceBlock space={6} />
				{/* @ts-expect-error TS(2769): No overload matches this call. */}
				<DownloadAppSection isMid={true} />
				<WishlistModal />
			</div>
		);
	}
}

const connectPage = connect(mapStateToProps, mapDispatchToProps);

const createHomePage = (comp: any) => connectPage(comp);

export default createHomePage(withCookies(HomePage));
