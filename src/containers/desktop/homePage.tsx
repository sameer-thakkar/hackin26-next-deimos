import { useEffect, useRef } from 'react';
import { connect } from 'react-redux';
import dynamic from 'next/dynamic';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import type { TSwiperRefActions } from '@headout/espeon/components/common/CustomSwiper';

import withCookies from 'HOC/withCookies';

import { SectionHeaderRightContainer } from 'Containers/desktop/citiesFeedPage';

import CityCardList from 'Components/common/cityCardListV2';
import Conditional from 'Components/common/conditional';
import DownloadAppSection from 'Components/common/downloadAppSection';
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import WhyHeadoutSection from 'Components/common/globalHeadoutPerksSection';
import LazyComponent from 'Components/common/lazyComponent';
import ProductCardList from 'Components/common/productCardList';
import StaticBanner from 'Components/common/staticBanner';
import ThingsToDoSection from 'Components/common/thingsToDoSection';
import { TrackScrollIntoView } from 'Components/common/trackInViewWrapper';
import NavigationButtons from 'Components/desktop/navigationButtons';
import RecentlyViewedProductList from 'Components/desktop/recentlyViewedListWrapper';
import TopAttractionSection from 'Components/desktop/topAttractionSection';
import ViewAllLink from 'Components/desktop/viewAllLink';

import { useSwiperArrows } from 'Hooks/useSwiperArrows';
import { trackEvent, trackSectionViews } from 'Utils/analytics';
import { createSanitisedIdentifer } from 'Utils/gen';
import HelmetUtilities from 'Utils/helmetUtils';
import {
	mapDispatchToProps,
	mapStateToProps,
	sendHomePageViewEvent,
} from 'Utils/homePage';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	HOME_PAGE,
} from 'Constants/analytics';
import {
	BANNER_HOMEPAGE,
	DEFAULT_LANG,
	GLOBAL_CITY_CODE,
	HOME_PAGE_CONTENT_START_ID,
	SEARCH_LOCATION,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

const HowHOWorksCarousel = dynamic(() =>
	import(
		/* webpackChunkName: "HowHOWorksCarousel" */ 'Components/common/HowHOWorksCarousel'
	).then(mod => mod.HowHOWorksCarousel),
);

const HomepagePromoBanner = dynamic(
	() =>
		import(
			/* webpackChunkName: 'HomepagePromoBanner' */ 'Components/common/HomepagePromoBanner'
		),
	{ ssr: false },
);

const ReviewsSection = dynamic(
	() =>
		import(
			/* webpackChunkName: 'GlobalReviewSection' */ 'Components/desktop/globalReviewSection'
		),
	{
		ssr: false,
	},
);

const PartnersSection = dynamic(
	() =>
		import(
			/* webpackChunkName: 'PartnersSection' */ 'Components/common/partnersSection'
		),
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
	countryCode?: string;
	headoutPicksProductIds: number[];
	location?: any;
	helmetFunctions?: any;
	languageCode: string;
	onMountDispatch?: () => void;
};

const HomePage = ({
	inTransition,
	headoutPicksProductIds,
	location,
	helmetFunctions,
	onMountDispatch,
}: HomePageProps) => {
	const headoutPicksCarouselRef = useRef<TSwiperRefActions>(null);
	const citiesCarouselRef = useRef<TSwiperRefActions>(null);

	const headoutPicksSwiperProps = useSwiperArrows();
	const citiesSwiperProps = useSwiperArrows();

	useEffect(() => {
		onMountDispatch?.();
		sendHomePageViewEvent();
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
					autoScrollOnFocus: true,
				}}
			/>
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
				title={strings.CONTINUE_BOOKING}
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
					ariaLabel="Explore world's top destinations carousel. Use left and right arrow keys to navigate through destinations."
					paramLang={lang}
					citiesCarouselRef={citiesCarouselRef}
					onSlideChanged={citiesSwiperProps.onSlideChanged}
				/>
			</div>

			<Conditional if={!lang || lang === DEFAULT_LANG}>
				<TrackScrollIntoView
					callback={trackSectionViews(
						ANALYTICS_EVENTS.HOME_PAGE.SECTION_VIEWED,
						HOME_PAGE.PROMO_BANNER,
					)}
				>
					<div className='core-column-container'>
						<HomepagePromoBanner
							onBannerClick={_event => {
								trackEvent({
									eventName:
										ANALYTICS_EVENTS.HOME_PAGE.CTA_CLICKED,
									[ANALYTICS_PROPERTIES.CTA_TYPE]:
										ANALYTICS_PROPERTIES.BANNER,
									[ANALYTICS_PROPERTIES.LABEL]:
										HOME_PAGE.PROMO_BANNER,
									[ANALYTICS_PROPERTIES.SECTION]:
										HOME_PAGE.PROMO_BANNER,
								});
							}}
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
					ariaListLabel="Headout's top recommendations carousel. Use left and right arrow keys to navigate through recommendations."
				/>
			</div>
			<TopAttractionSection
				ariaListLabel='Top Things To Do Worldwide carousel. Use left and right arrow keys to navigate through slides.'
				lang={lang}
				isGlobalHomePage
				cityCode={GLOBAL_CITY_CODE}
				onScrollIntoView={trackSectionViews(
					ANALYTICS_EVENTS.HOME_PAGE.SECTION_VIEWED,
					HOME_PAGE.TOP_THINGS_TO_DO_WORLDWIDE,
				)}
			/>
			<Conditional if={!lang || lang === DEFAULT_LANG}>
				<SpaceBlock space={4} />
				<LazyComponent placeHolderHeight='417px'>
					<HowHOWorksCarousel />
				</LazyComponent>
				<SpaceBlock space={5} />
			</Conditional>
			<Conditional if={!lang || lang === DEFAULT_LANG}>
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
			<DownloadAppSection />
		</div>
	);
};

const connectPage = connect(mapStateToProps, mapDispatchToProps);

const createHomePage = (comp: any) => connectPage(comp);

export default createHomePage(withCookies(HomePage));
