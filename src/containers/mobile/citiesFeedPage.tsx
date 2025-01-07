import type { MouseEvent } from 'react';
import React, { useEffect, useState } from 'react';
import { connect, useSelector } from 'react-redux';
import dynamic from 'next/dynamic';
import { useRouter, withRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { css } from '@headout/pixie/css';

import withCookies from 'HOC/withCookies';

import MustDoThingsSection from 'Containers/common/mustDoThingsSection';
import {
	Container,
	Heading as PersonaAffinityHeading,
} from 'Containers/common/personaAffinity/entryBox/styles';

import { MobileBlogsContainer } from 'Components/common/blogsSection/styles';
import { BrandLoader } from 'Components/common/brandLoader';
import BreadCrumb from 'Components/common/breadCrumb';
import { SubCategoriesContainer } from 'Components/common/categoriesAndSubCategories/style';
import Conditional from 'Components/common/conditional';
import Heading from 'Components/common/heading';
import LazyComponent from 'Components/common/lazyComponent';
import LH2 from 'Components/common/localizedTags/localizedHeading2';
import ReviewSection from 'Components/common/reviewSection';
import {
	Heading as ReviewHeading,
	MobileCarousel,
} from 'Components/common/reviewSection/style';
import SearchBox from 'Components/common/searchBox';
import Drawer, { GlobalModalStyles } from 'Components/common/sideDrawer';
import ThingsToDoSection from 'Components/common/thingsToDoSection';
import { ThingsToDoSectionWrapper } from 'Components/common/thingsToDoSection/style';
import { TrackScrollIntoView } from 'Components/common/trackInViewWrapper';
import type { SectionTabInfo } from 'Components/desktop/sectionsTabCarousel/interface';
import BannerCarousel from 'Components/mobile/bannerCarousel';
import TravelGuidePage from 'Components/mobile/cityTravelGuide';
import TravelGuideFab from 'Components/mobile/cityTravelGuide/fab';
import { StyledCollectionCardRating } from 'Components/mobile/collectionCard';
import { DownloadSection } from 'Components/mobile/downloadSection';
import ExpandedCategoryView from 'Components/mobile/expandedCategoryView';
import ExperiencesSection from 'Components/mobile/experiencesSection';
import HorizontalCityCardList from 'Components/mobile/horizontalCityCardList';
import ItinerariesBlogSection from 'Components/mobile/itinerariesBlogSection';
import MustDoThingsVideo from 'Components/mobile/mustDoThingsVideo';
import TopAttractionSection, {
	FeedSectionHeader,
} from 'Components/mobile/topAttractionSection';
import TopAttractionSectionV2 from 'Components/mobile/topAttractionSectionV2';
import TopExperiencesSection from 'Components/mobile/topExperiencesSection';
import { CitiesPageHeadingSection } from 'Components/mobile/topExperiencesSection/styles';
import TopOffers from 'Components/mobile/topOffersSection';
import WhyHeadoutStrip, {
	WhyHeadoutContainer,
} from 'Components/mobile/whyHeadoutStrip';

import useABTesting from 'Hooks/useABTesting';
import useDidUpdateEffect from 'Hooks/useDidUpdateEffect';
import {
	getTopProductIds,
	trackEvent,
	trackPageView,
	trackSectionViews,
} from 'Utils/analytics';
import {
	getCityImage,
	getGlobalPageUrlAsPath,
	getSectionTabInfos,
	shouldResolveTofuExperiment,
	shouldResolveTofuM2Experiment,
	shouldResolveTofuM3Experiment,
	showRevampedCityPageM3Variant,
	showRevampedCityPageVariant,
} from 'Utils/cityUtils';
import { isBlogSupportedLang } from 'Utils/gen';
import HelmetUtilities from 'Utils/helmetUtils';
import {
	getAvailableProductIds,
	getBlogsByCityCode,
	getCategoryFeedSections,
	getCategoryIdsByCityCode,
	getCitiesMap,
	getCurrentPage,
	getHost,
	getNearByCityCodes,
	getPersonas,
	getProductCard,
	getRecentlyViewedProductIds,
	isBot,
} from 'Utils/stateUtils';
import {
	getApiString,
	getLocationObjectFromRouter,
	getWebPathString,
} from 'Utils/urlUtils';

import { setLazyOverride } from 'Thunks/app';
import { fetchCategoryFeed } from 'Thunks/categories';
import { fetchProductList } from 'Thunks/productList';
import { changeCity } from 'Actions/city';
import { changePage } from 'Actions/page';
import { updateUserAttributes } from 'Actions/user';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	CITY_PAGE,
} from 'Constants/analytics';
import {
	CITY_FILTER_TYPE,
	CITY_PAGE_CONTENT_START_ID,
	CITY_TRAVEL_GUIDE_VIDEO,
	GLOBAL_CITY_CODE,
	PAGE_TYPE,
	SEARCH_LOCATION,
	SORT_TYPE,
	TOFU_CITY_PAGE_COLLECTIONS_DATA,
} from 'Constants/constants';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import CityBanner from './cityBanner';
import RecentlyViewedProductList from './recentlyViewedListWrapper';

const BlogsSection = dynamic(() => import('Components/common/blogsSection'));
const LongFormContent = dynamic(
	() => import('Components/common/longFormContent'),
);

const PersonaAffinityEntryBox = dynamic(
	() =>
		import(
			/* webpackChunkName: 'PersonaAffinityEntryBox' */ 'Containers/common/personaAffinity/entryBox'
		),
);
const CityPageProductFeed = dynamic(
	() =>
		import(
			/* webpackChunkName: 'CityPageProductFeed' */ 'Containers/mobile/cityPageProductFeed'
		),
	{ ssr: false },
);
const SectionsTabCarousel = dynamic(
	() =>
		import(
			/* webpackChunkName: 'SectionTabsCarousel' */ 'Components/mobile/sectionsTabCarousel'
		),
);
const ReelsSection = dynamic(
	() =>
		import(
			/* webpackChunkName: 'ReelsSection' */ 'Components/mobile/reelsSection'
		),
);

export const illustrationStyle = css({
	position: 'absolute',
	right: '10px',
});

const BreadCrumbContainer = styled.div`
	padding: 1.5rem;
`;
/* Styled Components */
const CityPageWrapper = styled.div`
	.heading-text {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		max-width: 69%;
		color: ${colors.GREY['44']};
	}

	.heading-desc-text {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
		color: ${colors.GREY['66']};
	}

	.view-all-text {
		${getFontDetailsByLabel(TYPE_LABELS.BUTTON_SMALL)};
		color: ${colors.GREY['44']};
	}

	.no-padding-top {
		padding-top: 0;
	}

	.circular-categories-container .nearby-cities-see-all {
		top: 4px;
	}

	.things-to-do-section {
		margin-top: 0;
	}

	.margin-bottom {
		margin-bottom: 2.5rem;
	}

	&.revamped-city-page {
		.search-input-wrapper {
			margin-inline: 1rem !important;
		}
		.feed-elements-heading {
			padding-inline: 1rem;
			margin: 0 0 1rem;
		}
		${CitiesPageHeadingSection} {
			margin-inline: 1rem;
			margin-block-start: -10px;
			margin-block-end: 1rem;
		}
		.product-list-wrapper
			.product-grid-wrapper
			.product-card-on-visible:last-child {
			margin: 0 !important;
		}
		.product-grid-wrapper {
			padding: 0 1rem 1.5rem 1rem;
			&::-webkit-scrollbar {
				display: none;
			}
		}
		.mini-product-card-list {
			column-gap: 1rem;
		}
		${FeedSectionHeader} {
			padding-inline: 1rem;
			padding-bottom: 0.25rem;
		}
		.top-attractions-carousel-wrapper {
			.collection-card:last-child {
				margin-right: 0;
			}
			padding-inline-start: 0.5rem;
			padding-inline-end: 1rem;
		}
		.search-input-wrapper {
			top: -30px;
		}
		${StyledCollectionCardRating} {
			.average-rating {
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)};
			}
		}
		.filter-container {
			z-index: 99; //header and footer is 100
			padding-inline: 1rem;
			margin-bottom: 8px;
			&.sticky {
				box-shadow: 0px 2px 8px 0px #0000001a, 0px 0px 1px 0px #0000001a;
			}
		}
		.city-page-revamped-filter-header {
			margin: 0 0 2px !important;
		}
		.product-feed-heading {
			max-width: initial;
		}
		.must-do-section-container {
			margin: 3rem 1rem 4rem;
		}
		.section-heading {
			margin-left: 1rem;
		}
		${MobileBlogsContainer} {
			padding: 0 1rem;
		}
		${ThingsToDoSectionWrapper} {
			.feed-section-header-title {
				margin: 0 1rem;
			}
		}
		.first-cat-tab {
			margin-left: 1rem !important;
		}
		${SubCategoriesContainer} {
			padding: 0 1rem;
		}
		${ReviewHeading} {
			padding: 0 1rem;
		}
		${MobileCarousel} {
			padding: 0 0.25rem;
		}
		.long-form-wrapper {
			padding: 0 1rem 3rem !important;
		}
		${BreadCrumbContainer} {
			padding: 1.5rem 1rem;
		}
		.download-section-container {
			margin: 0 1rem 3rem;
		}
		${WhyHeadoutContainer} {
			margin: 3rem 1rem;
		}
		.circular-categories-wrapper {
			padding: 0 0.625rem 0.625rem;
		}
		${PersonaAffinityHeading} {
			padding: 0 1rem;
		}
		.search-input-wrapper {
			top: -30px;
		}
		${StyledCollectionCardRating} {
			.average-rating {
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)};
				margin-right: 2px;
			}
			.ratings-count {
				color: ${colors.CANDY_1};
			}
		}
		.must-do-section-container {
			margin-bottom: 6px;
		}
		${Container} {
			padding-bottom: 3rem;
		}
		${BreadCrumbContainer} {
			padding-top: 0;
			padding-inline: 0;
			ol {
				padding-inline: 1rem;
			}
		}
		.product-card-v3 .review-count {
			color: ${colors.CANDY_1};
		}
		.blogs-section-container {
			margin-top: 3rem;
		}
		.review-section-container {
			padding-top: 1.5rem;
		}
		.-mt-10 {
			margin-top: -10px;
		}
		.reels-background-gradient {
			background: linear-gradient(180deg, #fff2f8 0%, #fefefe 100%);
			width: 100%;
			height: 23.4375rem;
			position: absolute;
			top: 190px;
		}
	}
`;

const SpaceBlock = styled.div<{ spaceHeight: number }>`
	width: 100%;
	height: ${({ spaceHeight }) => `${spaceHeight}rem`};
`;

const sendAnalyticsEvents = (
	availableRecommendedProductIds: any,
	cityDisplayName: any,
) => {
	const top10Products = getTopProductIds(availableRecommendedProductIds);
	updateUserAttributes({ lastCityViewed: cityDisplayName });
	trackPageView({
		pageType: PAGE_TYPE.CITY,
		...(Array.isArray(top10Products) &&
			top10Products.length && { 'Top 10 Products': top10Products }),
	});
};
export const SHOW_CONTENT_PAGE_HASH = 'showContentPage';

const CitiesPageElements = ({
	citiesMap,
	paramLang,
	cityDisplayName,
	cityCode,
	availableRecommendedProductIds,
	helmetFunctions,
	nearByCityCodes,
	prismicLongFormContent,
	sections,
	location,
	onMountDispatch,
	onCityChange,
	recommendedProductIds,
	pageType,
	blogPosts,
	shouldShowPersonaSection,
	onOverrideLazyload,
}: any) => {
	const [travelGuideDrawerOpen, setTravelGuideDrawerOpen] = useState(false);
	const isUser = useSelector(state => !isBot(state));
	const cityPageM2Variant = useABTesting({
		shouldResolveVariant: shouldResolveTofuM2Experiment({
			isUser,
			pageType,
			cityCode,
			paramLang,
		}),
		EXPERIMENT_TYPE: EXPERIMENT_NAMES.TOFU_CITY_PAGE_M2,
	});
	const cityPageM3Variant = useABTesting({
		shouldResolveVariant: shouldResolveTofuM3Experiment({
			isUser,
			pageType,
			cityCode,
			paramLang,
		}),
		EXPERIMENT_TYPE: EXPERIMENT_NAMES.TOFU_CITY_PAGE_M3,
	});

	const isRecentlyViewedSectionPresent = useSelector(state => {
		let productIds = getRecentlyViewedProductIds(
			state,
			cityCode || GLOBAL_CITY_CODE,
		);
		productIds = productIds
			?.map((id: any) => getProductCard(state, id))
			?.map((p: any) => p?.id);
		return productIds?.length > 0;
	});
	useEffect(() => {
		onMountDispatch({ cityCode });
		window.scrollTo({
			top: 0,
			left: 0,
			behavior: 'smooth',
		});
	}, []);

	useEffect(() => {
		sendAnalyticsEvents(availableRecommendedProductIds, cityDisplayName);
	}, [recommendedProductIds, cityDisplayName]);

	useDidUpdateEffect(() => {
		onCityChange({ cityCode });
	}, [cityCode]);

	const router = useRouter();

	const openTravelGuideDrawer = (e: MouseEvent) => {
		e.preventDefault();
		setTravelGuideDrawerOpen(true);
		const currentURL = new URL(router.asPath, window.location.origin);
		currentURL.hash = SHOW_CONTENT_PAGE_HASH;
		router.push(currentURL.toString(), currentURL.toString(), {
			shallow: true,
			scroll: false,
		});

		trackEvent({
			eventName: ANALYTICS_EVENTS.FAB_ICON_CLICKED,
			[ANALYTICS_PROPERTIES.PAGE_TYPE]: pageType,
			[ANALYTICS_PROPERTIES.LABEL]: 'Plan your trip',
		});
	};

	const closeTravelGuideDrawer = () => {
		router.back();
	};

	// for users with hash present in the URL
	useEffect(() => {
		const shouldShowOverlay = router.asPath.includes(
			SHOW_CONTENT_PAGE_HASH,
		);
		setTravelGuideDrawerOpen(shouldShowOverlay);
	}, [router.asPath]);

	const componentName = 'cities-page';

	const linkTexts = [
		strings.BREADCRUMB_HOME,
		strings.formatString(strings.THINGS_TO_DO_IN_CITY, cityDisplayName),
	];
	const linkUrls = [getGlobalPageUrlAsPath({ lang: paramLang }), ''];

	const { slices, lfcSuffixOverride, wrapInFAQSchema } =
		prismicLongFormContent || {};

	const sectionTabInfos = getSectionTabInfos(sections);

	const toursLink = `${
		paramLang && paramLang !== 'en' ? `/${paramLang}` : ''
	}/tours/${getWebPathString(cityCode)}`;

	const trackCategoryTabClick = ({
		sectionTabInfo,
		index,
	}: {
		sectionTabInfo: SectionTabInfo;
		index: number;
	}) => {
		const { title } = sectionTabInfo;
		trackEvent({
			eventName: ANALYTICS_EVENTS.CATEGORY_TAB_CLICKED,
			[ANALYTICS_PROPERTIES.CATEGORY_NAME]: title,
			[ANALYTICS_PROPERTIES.RANKING]: index + 1,
		});
	};

	if (!citiesMap) return null;
	if (
		shouldResolveTofuExperiment({
			isUser,
			pageType,
			cityCode,
			paramLang,
		}) &&
		cityPageM2Variant === null &&
		cityPageM3Variant === null
	)
		return <BrandLoader isLoading />;

	const showRevampedCityPage = showRevampedCityPageVariant({
		isUser,
		pageType,
		cityCode,
		paramLang,
		cityPageVariant: cityPageM2Variant || cityPageM3Variant,
	});
	const showM3CityPage = showRevampedCityPageM3Variant({
		isUser,
		pageType,
		cityCode,
		paramLang,
		cityPageVariant: cityPageM3Variant,
	});

	const customWidgets = TOFU_CITY_PAGE_COLLECTIONS_DATA.get(
		cityCode?.toUpperCase(),
	);

	return (
		<CityPageWrapper
			className={showRevampedCityPage ? 'revamped-city-page' : ''}
		>
			<HelmetUtilities {...helmetFunctions} />
			<Conditional if={!showRevampedCityPage}>
				<BannerCarousel cityDisplayName={cityDisplayName} />
			</Conditional>
			<Conditional if={showRevampedCityPage}>
				<CityBanner
					bannerUrl={getCityImage(citiesMap, cityCode)}
					bannerSubtext={strings.CITY_BANNER_SUBTEXT[cityCode] || ''}
					cityName={cityDisplayName}
				/>
			</Conditional>
			<div className='feed-container search-feed-container'>
				<SearchBox
					currentPage={PAGE_TYPE.CITY}
					searchLocation={SEARCH_LOCATION.MID}
					transparentSearchButton={showRevampedCityPage}
					fullWidth={showRevampedCityPage}
				/>
			</div>
			<Conditional if={showRevampedCityPage}>
				<TravelGuideFab onClick={openTravelGuideDrawer} />
			</Conditional>
			<Conditional if={showRevampedCityPage}>
				<GlobalModalStyles />
				<Drawer
					position={'right'}
					customTransition='rtl'
					isOpen={travelGuideDrawerOpen}
					customZIndex={100002}
					fullWidth={true}
					focusTrap={false}
					backdrop={true}
					disablePageScroll={true}
					onClose={closeTravelGuideDrawer}
					removeWhenClosed
				>
					<TravelGuidePage
						slices={slices}
						lfcSuffixOverride={lfcSuffixOverride}
						cityDisplayName={cityDisplayName}
						wrapInFAQSchema={wrapInFAQSchema}
						cityCode={cityCode}
						paramLang={paramLang}
						nearByCityCodes={nearByCityCodes}
						blogPosts={blogPosts}
						showM3CityPage={showM3CityPage}
					/>
				</Drawer>
			</Conditional>
			<div className={showRevampedCityPage ? '-mt-10' : ''}>
				<Conditional
					if={!showRevampedCityPage && sectionTabInfos?.length >= 4}
				>
					<SectionsTabCarousel
						sectionTabsInfo={sectionTabInfos}
						resetAtTop
						topOffset={136}
						onOverrideLazyload={onOverrideLazyload}
						onSectionTabClick={trackCategoryTabClick}
					/>
				</Conditional>
				<div id={CITY_PAGE_CONTENT_START_ID} />
				<RecentlyViewedProductList
					onScrollIntoView={trackSectionViews(
						ANALYTICS_EVENTS.CITY_PAGE.SECTION_VIEWED,
						CITY_PAGE.RECENTLY_VIEWED,
					)}
					lang={paramLang}
					showUpdatedProductCard={showRevampedCityPage}
					showMiniProductCard={showRevampedCityPage}
				/>
				<Conditional if={showRevampedCityPage && showM3CityPage}>
					<Conditional if={!isRecentlyViewedSectionPresent}>
						<div className='reels-background-gradient' />
					</Conditional>
					<ReelsSection
						showBackgroundGradient={isRecentlyViewedSectionPresent}
					/>
				</Conditional>
				<Conditional if={showRevampedCityPage}>
					<TopAttractionSectionV2
						lang={paramLang}
						cityCode={cityCode}
						cityName={cityDisplayName}
						onScrollIntoView={trackSectionViews(
							ANALYTICS_EVENTS.CITY_PAGE.SECTION_VIEWED,
							CITY_PAGE.TOP_10_TRENDING_THINGS_TO_DO,
						)}
					/>
				</Conditional>
				<Conditional if={!showRevampedCityPage}>
					<TopExperiencesSection
						cityDisplayName={cityDisplayName}
						toursHref={toursLink}
						availableRecommendedProductIds={
							availableRecommendedProductIds
						}
						showRevampedCityPage={showRevampedCityPage}
					/>
				</Conditional>
				<Conditional if={!showRevampedCityPage}>
					<TopAttractionSection
						lang={paramLang}
						cityCode={cityCode}
						cityName={cityDisplayName}
						onScrollIntoView={trackSectionViews(
							ANALYTICS_EVENTS.CITY_PAGE.SECTION_VIEWED,
							CITY_PAGE.TOP_THINGS_TO_DO,
						)}
						attractionsCountLimit={15}
						showRevampedCityPage={showRevampedCityPage}
					/>
				</Conditional>
				<Conditional
					if={!showRevampedCityPage && shouldShowPersonaSection}
				>
					<PersonaAffinityEntryBox
						onScrollIntoView={trackSectionViews(
							ANALYTICS_EVENTS.CITY_PAGE.SECTION_VIEWED,
							CITY_PAGE.PERSONA_AFFINITY,
						)}
					/>
				</Conditional>
				<Conditional if={showRevampedCityPage}>
					<ItinerariesBlogSection
						onScrollIntoView={trackSectionViews(
							ANALYTICS_EVENTS.CITY_PAGE.SECTION_VIEWED,
							CITY_PAGE.MOST_LOVED_ITINERARIES,
						)}
						cityCode={cityCode}
					/>
					<TopOffers
						onScrollIntoView={trackSectionViews(
							ANALYTICS_EVENTS.CITY_PAGE.SECTION_VIEWED,
							CITY_PAGE.DEAL_OR_NO_DEAL,
						)}
					/>
					<MustDoThingsVideo
						videoUrl={
							CITY_TRAVEL_GUIDE_VIDEO[cityCode?.toUpperCase()]
								?.videoUrl
						}
						fallbackImageUrl={
							CITY_TRAVEL_GUIDE_VIDEO[cityCode?.toUpperCase()]
								?.thumbnailUrl
						}
						duration={
							CITY_TRAVEL_GUIDE_VIDEO[cityCode?.toUpperCase()]
								?.durationLabel
						}
						title={strings.formatString(
							strings.CITY_UNWRAPPED_TRAVEL_GUIDE,
							cityDisplayName,
						)}
						onScrollIntoView={trackSectionViews(
							ANALYTICS_EVENTS.CITY_PAGE.SECTION_VIEWED,
							CITY_PAGE.CITY_LONG_VIDEO_SECTION,
						)}
					/>
					<ExperiencesSection
						cityCode={cityCode}
						sectionHeading={CITY_PAGE.DO_MORE_SAVE_MORE}
						sortType={SORT_TYPE.POPULARITY}
						filterType={CITY_FILTER_TYPE.COMBOS}
					/>
					{customWidgets?.map(
						({ cityCode, collectionId, displayName }) => (
							<ExperiencesSection
								key={collectionId}
								cityCode={cityCode}
								sectionHeading={displayName}
								sortType={SORT_TYPE.POPULARITY}
								filterType={CITY_FILTER_TYPE.CUSTOM_WIDGETS}
								collectionId={collectionId}
							/>
						),
					)}
				</Conditional>
				<Conditional if={!showRevampedCityPage}>
					<SpaceBlock spaceHeight={2.4} />
					{sections.map((section: any, sectionIndex: number) => (
						<LazyComponent
							key={section?.title}
							id={sectionTabInfos[sectionIndex]?.lazyContainerId}
						>
							<ExpandedCategoryView
								key={section?.title}
								cityCode={cityCode}
								location={location}
								className='feed-container no-padding-top'
								gridClassName={componentName}
								section={section}
								onScrollIntoView={trackSectionViews(
									ANALYTICS_EVENTS.CITY_PAGE.SECTION_VIEWED,
									section?.title,
								)}
								sectionIndex={sectionIndex}
							/>
						</LazyComponent>
					))}
				</Conditional>
				<Conditional if={showRevampedCityPage}>
					<CityPageProductFeed
						cityCode={cityCode}
						cityDisplayName={cityDisplayName}
						onScrollIntoView={trackSectionViews(
							ANALYTICS_EVENTS.CITY_PAGE.SECTION_VIEWED,
							CITY_PAGE.CITY_VERTICAL_PRODUCT_FEED,
						)}
					/>
				</Conditional>
			</div>
			<Conditional if={!showRevampedCityPage}>
				<MustDoThingsSection
					cityName={cityDisplayName}
					cityCode={cityCode}
					lang={paramLang}
					onScrollIntoView={trackSectionViews(
						ANALYTICS_EVENTS.CITY_PAGE.SECTION_VIEWED,
						CITY_PAGE.MUST_DO_THINGS,
					)}
					cityCategoryRank={sectionTabInfos?.length + 1}
				/>
			</Conditional>

			<Conditional
				if={
					!showRevampedCityPage &&
					blogPosts.length >= 3 &&
					isBlogSupportedLang(paramLang)
				}
			>
				<>
					<BlogsSection
						city={cityDisplayName}
						pageType={pageType}
						posts={blogPosts}
					/>
					<Conditional if={!showRevampedCityPage}>
						<SpaceBlock spaceHeight={4.8} />
					</Conditional>
				</>
			</Conditional>
			<Conditional if={showRevampedCityPage && shouldShowPersonaSection}>
				<PersonaAffinityEntryBox
					onScrollIntoView={trackSectionViews(
						ANALYTICS_EVENTS.CITY_PAGE.SECTION_VIEWED,
						CITY_PAGE.PERSONA_AFFINITY,
					)}
				/>
			</Conditional>
			<Conditional if={!showRevampedCityPage}>
				<ThingsToDoSection
					cityDisplayName={cityDisplayName}
					cityCode={cityCode}
					lang={paramLang}
					onScrollIntoView={trackSectionViews(
						ANALYTICS_EVENTS.CITY_PAGE.SECTION_VIEWED,
						CITY_PAGE.BROWSE_BY_THEMES,
					)}
					isMobile
				/>
			</Conditional>
			<Conditional if={!showRevampedCityPage}>
				<ReviewSection city={cityCode} />
			</Conditional>
			<div
				className={'feed-container margin-bottom nearby-cities-section'}
			>
				<TrackScrollIntoView
					callback={trackSectionViews(
						ANALYTICS_EVENTS.CITY_PAGE.SECTION_VIEWED,
						CITY_PAGE.NEARBY_CITIES,
					)}
				>
					<Heading className='feed-elements-heading core-section-header-container'>
						<LH2 className={'heading-text'}>
							{strings.NEARBY_CITIES_TO_EXPLORE}
						</LH2>
					</Heading>
				</TrackScrollIntoView>
				<HorizontalCityCardList
					paramLang={paramLang}
					cityCodes={nearByCityCodes}
					citiesMap={citiesMap}
					// @ts-expect-error TS(2322): Type '{ paramLang: any; cityCodes: any; citiesMap:... Remove this comment to see the full error message
					imageInView={4}
					showViewAll={true}
					showChevron={true}
					isNearbyCities
				/>
			</div>
			<Conditional if={showRevampedCityPage}>
				<ThingsToDoSection
					cityDisplayName={cityDisplayName}
					cityCode={cityCode}
					lang={paramLang}
					onScrollIntoView={trackSectionViews(
						ANALYTICS_EVENTS.CITY_PAGE.SECTION_VIEWED,
						CITY_PAGE.BROWSE_BY_THEMES,
					)}
					isMobile
				/>
			</Conditional>
			<Conditional if={slices}>
				<LongFormContent
					slices={slices}
					lfcSuffixOverride={lfcSuffixOverride}
					entityDisplayName={cityDisplayName}
					wrapInFAQSchema={wrapInFAQSchema}
				/>
			</Conditional>
			<BreadCrumbContainer>
				<BreadCrumb
					linkTexts={linkTexts}
					linkUrls={linkUrls}
					isMobile
				/>
			</BreadCrumbContainer>
			<DownloadSection />
			<WhyHeadoutStrip />
		</CityPageWrapper>
	);
};

const mapStateToProps = (state: any, ownProps: any) => {
	const { query, pathname, asPath } = ownProps.router;
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const paramLang = query.lang;
	const cityCode = getApiString(query.city);
	const categoryIds = getCategoryIdsByCityCode(state, cityCode) || [];
	const cityDisplayName = state?.city?.citiesMap?.[cityCode]?.displayName;
	const recommendedProductIds =
		state?.productList?.[cityCode]?.[`sort-type=${SORT_TYPE.RECOMMENDED}`]
			?.productIdList || [];
	const sections = getCategoryFeedSections(state, cityCode) || [];
	sections.forEach((section: any) => {
		section.title = section.title ?? '';
	});

	const pageType = getCurrentPage(state);
	const blogPosts = getBlogsByCityCode({ state, cityCode });

	const shouldShowPersonaSection =
		(getPersonas(state, cityCode)?.personaAffinities ?? []).length > 2;

	return {
		location,
		paramLang,
		citiesMap: getCitiesMap(state),
		categoryIds,
		cityCode,
		cityDisplayName,
		recommendedProductIds,
		availableRecommendedProductIds: getAvailableProductIds(
			state,
			recommendedProductIds,
		),
		host: getHost(state),
		nearByCityCodes: getNearByCityCodes(state),
		sections,
		pageType,
		blogPosts,
		shouldShowPersonaSection,
	};
};

const mapDispatchToProps = (dispatch: any, ownProps: any) => ({
	// @ts-expect-error TS(7031): Binding element 'cityCode' implicitly has an 'any'... Remove this comment to see the full error message
	onMountDispatch({ cityCode }) {
		dispatch(changeCity({ cityCode }));
		dispatch(changePage(PAGE_TYPE.CITY));
		dispatch(
			fetchCategoryFeed({
				cityCode,
				lang: ownProps.router.query.lang,
			}),
		);
		dispatch(
			fetchProductList({
				cityCode,
				params: `sort-type=${SORT_TYPE.RECOMMENDED}`,
				lang: ownProps.router.query.lang,
			}),
		);
	},
	// @ts-expect-error TS(7031): Binding element 'cityCode' implicitly has an 'any'... Remove this comment to see the full error message
	onCityChange({ cityCode }) {
		dispatch(
			fetchCategoryFeed({
				cityCode,
				lang: ownProps.router.query.lang,
			}),
		);
		dispatch(changeCity({ cityCode }));
		dispatch(
			fetchProductList({
				cityCode,
				params: `sort-type=${SORT_TYPE.RECOMMENDED}`,
				lang: ownProps.router.query.lang,
			}),
		);
	},
	onOverrideLazyload() {
		return dispatch(setLazyOverride());
	},
});

const connectCitiesPage = connect(mapStateToProps, mapDispatchToProps);

const CitiesPage = withRouter(
	connectCitiesPage(withCookies(CitiesPageElements)),
);

export default CitiesPage;
