import React, { useEffect, useRef } from 'react';
import { connect } from 'react-redux';
import dynamic from 'next/dynamic';
// @ts-expect-error TS(7016): Could not find a declaration file for module 'ouib... Remove this comment to see the full error message
import exitIntentDetector from 'ouibounce';
import styled from 'styled-components';

import withCookies from 'HOC/withCookies';

import { SectionHeaderRightContainer } from 'Containers/desktop/citiesFeedPage';

import CityCardList from 'Components/common/cityCardListV2';
import Conditional from 'Components/common/conditional';
import { SwiperRefActions } from 'Components/common/customSwiper/interface';
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import WhyHeadoutSection from 'Components/common/globalHeadoutPerksSection';
import ImagePromoBanner from 'Components/common/imagePromoBanner';
import ProductCardList from 'Components/common/productCardList';
import StaticBanner from 'Components/common/staticBanner';
import ThingsToDoSection from 'Components/common/thingsToDoSection';
import { TrackScrollIntoView } from 'Components/common/trackInViewWrapper';
import DownloadAppSection from 'Components/desktop/downloadAppSection';
import NavigationButtons from 'Components/desktop/navigationButtons';
import RecentlyViewedProductList from 'Components/desktop/recentlyViewedListWrapper';
import TopAttractionSection from 'Components/desktop/topAttractionSection';
import ViewAllLink from 'Components/desktop/viewAllLink';

import { useSwiperArrows } from 'Hooks/useSwiperArrows';
import {
	getExitIntentConfiguration,
	trackEvent,
	trackSectionViews,
} from 'Utils/analytics';
import { createSanitisedIdentifer } from 'Utils/gen';
import HelmetUtilities from 'Utils/helmetUtils';
import {
	mapDispatchToProps,
	mapStateToProps,
	sendHomePageViewEvent,
} from 'Utils/homePage';

import { ANALYTICS_EVENTS, HOME_PAGE } from 'Constants/analytics';
import {
	BANNER_HOMEPAGE,
	DISNEYLAND_PARIS_PROMO,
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

const MembershipFlowHandler = dynamic(() =>
	import('Containers/common/MembershipFlowHandler').then(
		module => module.MembershipFlowHandler,
	),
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
	countryCode?: string;
	headoutPicksProductIds: number[];
	location?: any;
	helmetFunctions?: any;
	setFetchNearbyCities?: any;
};

const HomePage = ({
	inTransition,
	headoutPicksProductIds,
	location,
	helmetFunctions,
	setFetchNearbyCities,
}: HomePageProps) => {
	const headoutPicksCarouselRef = useRef<SwiperRefActions>(null);
	const citiesCarouselRef = useRef<SwiperRefActions>(null);

	const headoutPicksSwiperProps = useSwiperArrows();
	const citiesSwiperProps = useSwiperArrows();

	useEffect(() => {
		sendHomePageViewEvent();
		exitIntentDetector(false, getExitIntentConfiguration());
	}, []);

	if (inTransition) return null;

	const { query } = location;
	const { lang } = query;

	return (
		<div className='feed-page-wrapper'>
			<HelmetUtilities {...helmetFunctions} />
			<StaticBanner
				banner={BANNER_HOMEPAGE}
				searchBarProps={{
					searchLocation: SEARCH_LOCATION.LEFT,
					location,
					setFetchNearbyCities,
					autoScrollOnFocus: true,
				}}
			/>
			<MembershipFlowHandler isDesktop={true} />
			<SpaceBlock id={HOME_PAGE_CONTENT_START_ID} space={4} />
			<WhyHeadoutSection />
			<SpaceBlock space={4} />
			<RecentlyViewedProductList
				lang={lang}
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
					<SectionHeaderRightContainer>
						<ViewAllLink
							to={`${
								lang && lang !== 'en' ? `/${lang}` : ''
							}/cities/`}
						/>
						<NavigationButtons
							showLeftArrow={citiesSwiperProps.showLeftArrow}
							showRightArrow={citiesSwiperProps.showRightArrow}
							prevSlide={citiesCarouselRef.current?.prevSlide}
							nextSlide={citiesCarouselRef.current?.nextSlide}
						/>
					</SectionHeaderRightContainer>
				</FeedSectionHeader>
				<CityCardList
					renderImagesInServer
					isHomePage
					paramLang={lang}
					citiesCarouselRef={citiesCarouselRef}
					onSlideChanged={citiesSwiperProps.onSlideChanged}
				/>
			</div>

			<Conditional if={!lang || lang === 'en'}>
				<TrackScrollIntoView
					callback={trackSectionViews(
						ANALYTICS_EVENTS.HOME_PAGE.SECTION_VIEWED,
						HOME_PAGE.PROMO_BANNER.DISNEYLAND_PARIS,
					)}
				>
					<div className='core-column-container'>
						<ImagePromoBanner
							onBannerClick={() =>
								trackEvent({
									eventName:
										ANALYTICS_EVENTS.HOME_PAGE.CTA_CLICKED,
									'CTA Type': 'Banner',
									Label: 'Book Now',
									Section:
										HOME_PAGE.PROMO_BANNER.DISNEYLAND_PARIS,
								})
							}
							tgid={DISNEYLAND_PARIS_PROMO.TGID}
							lang={lang}
							imageUrl={
								DISNEYLAND_PARIS_PROMO.BANNER_IMAGE_URL.DESKTOP
							}
							imageAlt={DISNEYLAND_PARIS_PROMO.BANNER_ALT_TEXT}
							height={401}
							width={1200}
						/>
					</div>
				</TrackScrollIntoView>
			</Conditional>

			<div className='core-column-container'>
				<FeedSectionHeader
					onScrollIntoView={trackSectionViews(
						ANALYTICS_EVENTS.HOME_PAGE.SECTION_VIEWED,
						HOME_PAGE.TOP_RECOMMENDATIONS,
					)}
					title={strings.CTP_CFP_HEADOUT_PICKS.title}
				>
					<NavigationButtons
						showLeftArrow={headoutPicksSwiperProps.showLeftArrow}
						showRightArrow={headoutPicksSwiperProps.showRightArrow}
						prevSlide={headoutPicksCarouselRef.current?.prevSlide}
						nextSlide={headoutPicksCarouselRef.current?.nextSlide}
					/>
				</FeedSectionHeader>
				<ProductCardList
					productIds={headoutPicksProductIds}
					showCityName
					productCarouselRef={headoutPicksCarouselRef}
					onSlideChanged={headoutPicksSwiperProps.onSlideChanged}
					parentIdentifier={createSanitisedIdentifer(
						strings.CTP_CFP_HEADOUT_PICKS.title,
					)}
				/>
			</div>
			<TopAttractionSection
				lang={lang}
				isGlobalHomePage
				cityCode={GLOBAL_CITY_CODE}
				onScrollIntoView={trackSectionViews(
					ANALYTICS_EVENTS.HOME_PAGE.SECTION_VIEWED,
					HOME_PAGE.TOP_THINGS_TO_DO_WORLDWIDE,
				)}
			/>
			<Conditional if={!lang || lang === 'en'}>
				<ReviewsSection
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
			<DownloadAppSection isMid={true} />
		</div>
	);
};

const connectPage = connect(mapStateToProps, mapDispatchToProps);

const createHomePage = (comp: any) => connectPage(comp);

export default createHomePage(withCookies(HomePage));
