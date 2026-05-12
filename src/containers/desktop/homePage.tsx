import { useCallback, useEffect, useMemo, useRef } from 'react';
import { connect } from 'react-redux';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import type { TSwiperRefActions } from '@headout/espeon/components/common/CustomSwiper';

import withCookies from 'HOC/withCookies';

import { SectionHeaderRightContainer } from 'Containers/desktop/citiesFeedPage';

import CityCardList from 'Components/common/cityCardListV2';
import Conditional from 'Components/common/conditional';
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import WhyHeadoutSection from 'Components/common/globalHeadoutPerksSection';
import ProductCardList from 'Components/common/productCardList';
import StaticBanner from 'Components/common/staticBanner';
import NavigationButtons from 'Components/desktop/navigationButtons';
import ViewAllLink from 'Components/desktop/viewAllLink';

import { useSwiperArrows } from 'Hooks/useSwiperArrows';
import { trackSectionViews } from 'Utils/analytics';
import HelmetUtilities from 'Utils/helmetUtils';
import {
	mapDispatchToProps,
	mapStateToProps,
	sendHomePageViewEvent,
} from 'Utils/homePage';
import { getLocationObjectFromRouter } from 'Utils/urlUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { ANALYTICS_EVENTS, HOME_PAGE } from 'Constants/analytics';
import {
	BANNER_HOMEPAGE,
	DEFAULT_LANG,
	GLOBAL_CITY_CODE,
	HOME_PAGE_CONTENT_START_ID,
	SEARCH_LOCATION,
	TOP_RECOMMENDATIONS_QA_MARKER,
} from 'Constants/constants';

const ReviewsSection = dynamic(
	() =>
		import(
			/* webpackChunkName: 'GlobalReviewSection' */ 'Components/common/GlobalReviewSection'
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
const DownloadAppSection = dynamic(
	() =>
		import(
			/* webpackChunkName: 'desktopHomeDownloadAppSection' */ 'Components/common/downloadAppSection'
		),
);
const HowHOWorksCarouselSlice = dynamic(
	() =>
		import(
			/* webpackChunkName: 'desktopHomeHowHowWorksCarouselSlice' */ 'Components/common/howHOWorksCarouselSlice'
		),
);
const ThingsToDoSection = dynamic(
	() =>
		import(
			/* webpackChunkName: 'desktopHomeThingsToDoSection' */ 'Components/common/thingsToDoSection'
		),
);
const RecentlyViewedProductList = dynamic(
	() =>
		import(
			/* webpackChunkName: 'desktopHomeRecentlyViewedListWrapper' */ 'Components/desktop/recentlyViewedListWrapper'
		),
	{
		ssr: false,
	},
);
const TopAttractionSection = dynamic(
	() =>
		import(
			/* webpackChunkName: 'desktopHomeTopAttractionSection' */ 'Components/desktop/topAttractionSection'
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
	deviceType?: string;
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
	deviceType,
	onMountDispatch,
}: HomePageProps) => {
	const intl = useIntlAdapter();
	const headoutPicksCarouselRef = useRef<TSwiperRefActions>(null);
	const citiesCarouselRef = useRef<TSwiperRefActions>(null);

	const headoutPicksSwiperProps = useSwiperArrows();
	const citiesSwiperProps = useSwiperArrows();
	const slideToPreviousCity = useCallback(() => {
		citiesCarouselRef.current?.prevSlide?.();
	}, []);
	const slideToNextCity = useCallback(() => {
		citiesCarouselRef.current?.nextSlide?.();
	}, []);
	const slideToPreviousHeadoutPick = useCallback(() => {
		headoutPicksCarouselRef.current?.prevSlide?.();
	}, []);
	const slideToNextHeadoutPick = useCallback(() => {
		headoutPicksCarouselRef.current?.nextSlide?.();
	}, []);

	const router = useRouter();
	const routerLocation = useMemo(
		() =>
			getLocationObjectFromRouter(
				router.query,
				router.pathname,
				router.asPath,
			),
		[router.query, router.pathname, router.asPath],
	);
	const resolvedLocation = location ?? routerLocation;

	useEffect(() => {
		onMountDispatch?.();
		sendHomePageViewEvent();
	}, []);

	if (inTransition) return null;

	const { query } = resolvedLocation;
	const { lang } = query;

	return (
		<div className='feed-page-wrapper'>
			<HelmetUtilities {...helmetFunctions} />
			<StaticBanner
				banner={BANNER_HOMEPAGE}
				deviceType={deviceType}
				searchBarProps={{
					searchLocation: SEARCH_LOCATION.LEFT,
					location: resolvedLocation,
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
				title={intl.t('CONTINUE_BOOKING')}
			/>
			<div className='core-column-container'>
				<FeedSectionHeader
					title={intl.t('HOME_PAGE.CITIES_HEADING')}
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
							prevSlide={slideToPreviousCity}
							nextSlide={slideToNextCity}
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

			<div className='core-column-container'>
				<FeedSectionHeader
					onScrollIntoView={trackSectionViews(
						ANALYTICS_EVENTS.HOME_PAGE.SECTION_VIEWED,
						HOME_PAGE.TOP_RECOMMENDATIONS,
					)}
					title={intl.t('CTP_CFP_HEADOUT_PICKS.title')}
				>
					<NavigationButtons
						showLeftArrow={headoutPicksSwiperProps.showLeftArrow}
						showRightArrow={headoutPicksSwiperProps.showRightArrow}
						prevSlide={slideToPreviousHeadoutPick}
						nextSlide={slideToNextHeadoutPick}
					/>
				</FeedSectionHeader>
				<ProductCardList
					productIds={headoutPicksProductIds}
					showCityName
					productCarouselRef={headoutPicksCarouselRef}
					onSlideChanged={headoutPicksSwiperProps.onSlideChanged}
					parentIdentifier={TOP_RECOMMENDATIONS_QA_MARKER}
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
				<HowHOWorksCarouselSlice
					sectionViewedEvent={
						ANALYTICS_EVENTS.HOME_PAGE.SECTION_VIEWED
					}
				/>
				<SpaceBlock space={5} />
			</Conditional>
			<ReviewsSection
				onScrollIntoView={trackSectionViews(
					ANALYTICS_EVENTS.HOME_PAGE.SECTION_VIEWED,
					HOME_PAGE.REVIEWS,
				)}
			/>
			<PartnersSection
				onScrollIntoView={trackSectionViews(
					ANALYTICS_EVENTS.HOME_PAGE.SECTION_VIEWED,
					HOME_PAGE.BEST_PARTNERS,
				)}
			/>
			<ThingsToDoSection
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
