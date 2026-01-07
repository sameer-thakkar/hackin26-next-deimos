// @ts-nocheck
import { useEffect, useMemo, useRef, useState } from 'react';
import { connect, useSelector } from 'react-redux';
import dynamic from 'next/dynamic';
import dayjs from 'dayjs';
// eslint-disable-next-line no-restricted-imports
import styled, { css } from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { Button } from '@headout/eevee';
import { Pill } from '@headout/espeon/components/common/Pill';
import { getLocalizedCount } from '@headout/espeon/utils/number';
import { COLORS } from '@headout/fresh-aer';
import { css as pixieCss } from '@headout/pixie/css';

import {
	MobileBlogsContainer,
	SectionHeading as BlogsSectionHeading,
} from 'Components/common/blogsSection/styles';
import BreadCrumb from 'Components/common/breadCrumb';
import { SubCategoriesContainer } from 'Components/common/categoriesAndSubCategories/style';
import Conditional from 'Components/common/conditional';
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import LazyComponent from 'Components/common/lazyComponent';
import LH3 from 'Components/common/localizedTags/localizedHeading3';
import LP from 'Components/common/localizedTags/localizedParagraph';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import {
	StyledContainer,
	StyledMwebCarousel,
} from 'Components/common/proTipsSection/styles';
import RenderOneOf from 'Components/common/renderOneOf';
import SkeletonLoader from 'Components/common/skeletonLoader';
import CollectionDescriptionSwipesheet from 'Components/mobile/collectionDescriptionSwipesheet';
import CollectionOverview from 'Components/mobile/collectionOverview';
import { TopAttractionSectionWrapper } from 'Components/mobile/topAttractionSection';

import { Chevron } from 'Assets/commonSvgs';
import { StarSvg } from 'Assets/svg/feedPage';
import HOGuestBusStop from 'Assets/svg/HOGuestBusStop';

import useAvailabilityFilter from 'Hooks/useAvailabilityFilter';
import { useFloatingActionButton } from 'Hooks/useFloatingActionButton';
import { usePopupTracking } from 'Hooks/usePopupTracking';
import {
	sendVariableToDataLayer,
	storeLastVisitedCollection,
	trackEvent,
	trackSectionViews,
} from 'Utils/analytics';
import { getProductListDetails } from 'Utils/categoryUtils';
import { getSectionContainerId } from 'Utils/cityUtils';
import {
	getAboutSectionPoiInfo,
	getBreadcrumbsForCollectionPage,
	isValidUTM,
	mapDispatchToProps,
	mapStateToProps,
	shouldShowCollectionRating,
} from 'Utils/collectionsUtils';
import { createSanitisedIdentifer, isBlogSupportedLang } from 'Utils/gen';
import HelmetUtilities from 'Utils/helmetUtils';
import {
	getCollectionCitiesRanking,
	getCollectionReviews,
	getCurrentCity,
	getProductBoostersExperimentBucket,
	getProductCard,
	getProductFlowExperimentBucket,
	isBot,
} from 'Utils/stateUtils';

import { ECollectionType, type Videos } from 'ReduxTypes/collection';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	COLLECTION_PAGE,
	EXPERIMENT_NAMES,
	PLATFORM_NAME,
} from 'Constants/analytics';
import {
	BROADWAY_COLLECTION_ID,
	COLLECTION_PAGE_SECTIONS,
	DEFAULT_LANG,
	LAZY_COMPONENT_SECTION_WRAPPER_PREFIX,
	LTD_COLLECTION_ID,
	PAGE_TYPE,
	SUB_CATEGORY_ID_DAY_TRIPS,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import { collectionsPageRecipe } from './styles';

const CuratedCollectionHeader = dynamic(
	() =>
		import(
			/* webpackChunkName: 'CuratedCollectionHeader' */ 'Components/common/curatedCollectionHeader'
		),
);
const OldCollectionHeader = dynamic(
	() =>
		import(
			/* webpackChunkName: 'OldCollectionHeader' */ 'Components/mobile/oldCollectionHeader'
		),
);

const CollectionReviewsSwipesheet = dynamic(
	() =>
		import(
			/* webpackChunkName: "collection-reviews-swipesheet" */ 'Components/mobile/collectionReviewsSwipesheet'
		),
	{ ssr: false },
);
const ProductCard = dynamic(
	() =>
		import(
			/* webpackChunkName: "product-card" */ 'Components/common/productCardComponent'
		),
);
const CollectionProductCard = dynamic(
	() =>
		import(
			/* webpackChunkName: 'CollectionProductCard' */ 'Containers/mobile/collectionProductCard'
		),
);
const CollectionSwipeSheet = dynamic(
	() =>
		import(
			/* webpackChunkName: 'CollectionSwipeSheet' */ 'Components/mobile/collectionSwipeSheet'
		),
);
const SectionsTabCarousel = dynamic(
	() =>
		import(
			/* webpackChunkName: "sections-tab-carousel" */ 'Components/mobile/sectionsTabCarousel'
		),
);
const RevampedProductCardGrid = dynamic(
	() =>
		import(
			/* webpackChunkName: "revamped-product-card-grid" */ 'Components/mobile/revampedProductCardGrid'
		),
);
const ProductCardGrid = dynamic(
	() =>
		import(
			/* webpackChunkName: "product-card-grid" */ 'Components/common/productCardGrid'
		),
);
const BlogsSection = dynamic(
	() =>
		import(
			/* webpackChunkName: "blogsSection" */ 'Components/common/blogsSection'
		),
);
const HorizontalCityCardList = dynamic(
	() =>
		import(
			/* webpackChunkName: "horizontal-city-card-list" */ 'Components/mobile/horizontalCityCardList'
		),
);
const LongFormContent = dynamic(
	() =>
		import(
			/* webpackChunkName: "long-form-content" */ 'Components/common/longFormContent'
		),
);
const OperatingHourTag = dynamic(
	() =>
		import(
			/* webpackChunkName: "operating-hour-tag" */ 'Components/common/operatingHourTag'
		),
);
const ReviewSection = dynamic(
	() =>
		import(
			/* webpackChunkName: "review-section" */ 'Components/common/reviewSection'
		),
);
const ThingsToDoSection = dynamic(
	() =>
		import(
			/* webpackChunkName: "things-to-do-section" */ 'Components/common/thingsToDoSection'
		),
);
const DownloadSection = dynamic(
	() =>
		import(
			/* webpackChunkName: "download-section" */ 'Components/common/downloadAppSection'
		),
);
const TopAttractionSection = dynamic(
	() =>
		import(
			/* webpackChunkName: "top-attraction-section" */ 'Components/mobile/topAttractionSection'
		),
);
const WhyHeadoutStrip = dynamic(
	() =>
		import(
			/* webpackChunkName: "why-headout-strip" */ 'Components/mobile/whyHeadoutStrip'
		),
);
const AboutPoiSection = dynamic(
	() =>
		import(
			/* webpackChunkName: "about-poi-section" */ 'Containers/common/aboutPoiSection'
		),
);
const CollectionHighlightSection = dynamic(
	() =>
		import(
			/* webpackChunkName: "collection-highlight-section" */ 'Containers/common/lfcHighlightsSection'
		),
);
const WhyVisitSection = dynamic(
	() =>
		import(
			/* webpackChunkName: "why-visit-section" */ 'Containers/common/whyVisitSection'
		),
);
const FunFactsSection = dynamic(
	() =>
		import(
			/* webpackChunkName: "fun-facts-section" */ 'Containers/common/funFactsSection'
		),
);
const ProTipsSection = dynamic(
	() =>
		import(
			/* webpackChunkName: "pro-tips-section" */ 'Components/common/proTipsSection'
		),
);
const PlanYourVisitSection = dynamic(
	() =>
		import(
			/* webpackChunkName: "plan-your-visit-section" */ 'Containers/common/planYourVisitSection'
		),
);

const NearByDestinationsSection = dynamic(
	() =>
		import(
			/* webpackChunkName: "NearByDestinationsSection" */ 'Components/common/nearByDestinationsSection'
		),
);

/* Styled Components */
const CollectionWrapper = styled.div`
	display: flex;
	flex: 1;
	flex-direction: column;
	justify-content: flex-start;

	.mobile-grid-wrapper {
		flex-direction: column;
		padding: 0 1rem 1rem 0;
		overflow-x: hidden;
	}

	.mobile-list-wrapper {
		margin: 0;
	}

	.feed-section-header-title {
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		max-width: calc(100dvw - 130px);
	}

	.blogs-carousel-container {
		margin-bottom: -3rem;
	}

	${TopAttractionSectionWrapper} {
		margin-top: 0;

		.core-section-header-container {
			padding: 0 1rem 0.75rem 1rem;
		}
	}

	.download-section-container {
		margin: 0 1rem 3rem;
	}

	.long-form-wrapper {
		padding: 0 1rem 3rem;
	}

	${BlogsSectionHeading} {
		margin-left: 1rem;
	}

	${MobileBlogsContainer} {
		padding: 0 1rem;
	}

	.first-cat-tab {
		margin-left: 1rem !important;
	}

	${SubCategoriesContainer} {
		padding: 0 1rem;
	}

	.product-list-wrapper .product-grid-wrapper {
		padding: 0 0 1.5rem 1rem;
	}

	${StyledContainer} {
		.section-container .section-header-container {
			margin-inline: 16px;
		}
	}

	${StyledMwebCarousel} {
		.tips-card:first-child,
		.tips-card:last-child {
			margin-inline-start: 16px;
		}
	}
`;

const ExploreSectionContainer = styled.div`
	margin: 0 1rem;
	display: flex;
	flex-direction: column;

	&.explore-collections {
		margin: 2rem 1rem 0 1rem;
	}

	&.about-poi,
	&.plan-your-visit {
		margin-block-start: 3rem;
		margin-block-end: 1rem;

		.feed-section-header-title {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
			@media (min-width: 768px) {
				${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};
			}
		}
	}
	&.plan-your-visit {
		margin-left: 0;
		margin-right: 0;
		.feed-section-header-title {
			@media (max-width: 768px) {
				margin-inline: 1rem;
			}
		}
		.plan-your-visit-tab-panel {
			@media (max-width: 768px) {
				padding-inline: 1rem;
			}
		}
	}
	&.why-visit,
	&.highlights {
		margin-block-start: 1rem;
		margin-block-end: 0.875rem;
		margin-inline: 0;
	}

	.product-list-wrapper .product-grid-wrapper {
		padding: 0;
	}

	.core-section-header-container {
		padding: 0;
	}

	.mweb-container {
		.heading-text {
			margin-inline: 1rem !important;
		}

		.carousel-card {
			&:first-child {
				margin-inline-start: 1rem;
			}

			scroll-margin-left: 1rem;
		}
	}
`;

const RevampedFilterSection = styled.div`
	display: flex;
	flex-direction: row;
	column-gap: 8px;
`;

const RevampedCardSection = styled.div`
	padding: 2rem 1rem 1rem;
	display: flex;
	flex-direction: column;
	gap: 24px;
`;

const RevampedEmptySection = styled.div`
	display: flex;
	flex-direction: column;
	gap: 16px;
	align-items: center;
	text-align: center;

	div {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)}
	}

	p {
		margin-top: 4px;
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
	}
`;

const PinnedSection = styled.div<{
	highlightedCard?: boolean;
}>`
	padding: 2rem 1rem 1rem;
	${({ highlightedCard }) =>
		highlightedCard &&
		css`
			padding: 1.25rem 0.6875rem 0.625rem;
		`};

	position: relative;
	${({ highlightedCard }) =>
		!highlightedCard &&
		css`
			&::after {
				position: absolute;
				left: 1rem;
				right: 1rem;
				bottom: -0.625rem;
				content: '';
				display: block;
				border-bottom: 1px solid ${COLORS.GRAY.G6};
				height: 0;
			}
		`};
`;

const CarouselSectionContainer = styled.div`
	display: flex;
	flex-direction: column;
	width: 100%;
	margin-top: 2rem;

	.carousel-sections {
		display: flex;
		flex-direction: column;

		.core-section-text-container {
			margin: 0 0 1rem 1rem;
		}
	}

	.product-list-wrapper {
		width: 100%;
	}
`;

const SpaceBlock = styled.div`
	width: 100%;
	height: 1.5rem;

	&.pinned-cards {
		height: 1rem;
	}
`;

const BreadCrumbContainer = styled.div`
	margin: 0.5rem 0 0;

	ol {
		padding: 0 1rem;
	}
`;

const FeedSectionContainer = styled.div`
	margin: 0 0 3rem;
	position: relative;

	.core-section-header {
		margin: 0 1rem 1.5rem;
	}

	> .view-all .nearby-cities-see-all {
		top: 0.25rem;
		right: 1rem;
	}

	.circular-categories-wrapper {
		padding: 0 1rem 0.625rem;
	}
`;

const breadCrumbWrapperStyles = pixieCss({
	paddingInline: 'space.24',
});

export type CollectionVideo = {
	url: string;
	fallbackImage: { url: string; altText: string };
};

enum ECollectionCardFilter {
	ALL = 'all',
	TODAY = 'today',
	TOMORROW = 'tomorrow',
}

const CollectionsPage = ({
	collectionsInfo,
	collectionType,
	lang,
	prismicLongFormContent,
	citiesMap,
	helmetFunctions,
	location,
	paginationParams,
	productListInfo,
	pageType,
	blogPosts,
	nearByCityCodes,
	onOverrideLazyload,
	poiInfo,
	query,
}: any) => {
	const collectionWrapperRef = useRef<HTMLDivElement>(null);
	const isUser = useSelector(state => !isBot(state));
	const [pageSortingParams, setPageSortingParams] =
		useState(paginationParams);
	useEffect(() => {
		setPageSortingParams(paginationParams);
	}, [paginationParams]);
	const { isLoading, nextPageUrl, productIds, totalItems } =
		getProductListDetails(productListInfo, pageSortingParams);
	const [productFilter, setProductFilter] = useState<ECollectionCardFilter>(
		ECollectionCardFilter.ALL,
	);
	const [isLoadingCards, setIsLoadingCards] = useState(false);
	const [highlightTourId, setHighlightTourId] = useState(null);
	const experiencesSectionRef = useRef<HTMLDivElement>(null);
	const {
		showOverview,
		showReviews: showReviewsSwipesheet,
		showDescription,
		setShowOverview,
		setShowReviews: setShowReviewsSwipesheet,
		setShowDescription,
	} = usePopupTracking({
		collectionId: collectionsInfo.id,
		collectionName: collectionsInfo.displayName,
		isMobile: true,
	});

	const {
		id,
		displayName: collectionDisplayName,
		collectionSectionProductMap,
		cityCode,
		subtext,
		ratingsInfo,
		heroImageUrl,
		videos,
		personaAffinityTags,
		useOldDesign,
	}: { videos: Videos } = collectionsInfo;

	const {
		operatingSchedules,
		name: poiName,
		content,
		recommendedDuration,
	} = poiInfo ?? {};

	const { attractionAndMustSeeFeatures, topReasonsToVisits, visitingTips } =
		content?.data ?? {};

	const isPoiCollection = collectionType === ECollectionType.POI;
	const isDayTripCollection = collectionType === ECollectionType.DAY_TRIP;

	const {
		quickInfo,
		aboutPoiDescription,
		funFacts,
		transportationOptions,
		amenities,
		accessibility,
		itemRestrictions,
		clothingRestrictions,
		guestRestrictions,
		entrances,
		timingNotes,
		poiOpSchedules,
		location: poiLocation,
	} = getAboutSectionPoiInfo(poiInfo);

	const city = useSelector(state => getCurrentCity(state));
	const { hasReviews, collectionRanking } = useSelector(state => {
		const reviewData = getCollectionReviews(state, id);
		const citiesRanking = getCollectionCitiesRanking(state, cityCode);
		const collectionRank = citiesRanking?.findIndex(
			(rank: number) => rank === id,
		);

		return {
			hasReviews: !!(
				reviewData?.reviews && reviewData?.reviews.length > 0
			),
			collectionRanking: {
				rank: collectionRank + 1,
				totalCount: citiesRanking?.length,
			},
		};
	});

	const { displayName, cityCode: currentCityCode } = city;
	const { slices, lfcSuffixOverride, wrapInFAQSchema } =
		prismicLongFormContent || {};

	// Tracking callbacks - memoized to prevent double-firing
	const trackSimilarThingsView = useMemo(
		() =>
			trackSectionViews(
				ANALYTICS_EVENTS.COLLECTION_PAGE_SECTION_VIEWED,
				COLLECTION_PAGE.SIMILAR_THINGS_TO_DO,
			),
		[],
	);

	const trackBrowseByThemesView = useMemo(
		() =>
			trackSectionViews(
				ANALYTICS_EVENTS.COLLECTION_PAGE_SECTION_VIEWED,
				COLLECTION_PAGE.BROWSE_BY_THEMES,
			),
		[],
	);

	const trackReviewsView = useMemo(
		() =>
			trackSectionViews(
				ANALYTICS_EVENTS.COLLECTION_PAGE_SECTION_VIEWED,
				COLLECTION_PAGE.REVIEWS,
			),
		[],
	);

	const trackNearbyCitiesView = useMemo(
		() =>
			trackSectionViews(
				ANALYTICS_EVENTS.COLLECTION_PAGE_SECTION_VIEWED,
				COLLECTION_PAGE.NEARBY_CITIES,
			),
		[],
	);

	const pinnedCardsInfo =
		collectionSectionProductMap?.[COLLECTION_PAGE_SECTIONS.PINNED_CARDS] ||
		{};
	const { tourGroupIds: pinnedCardsId, title: pinnedCardSectionTitle } =
		pinnedCardsInfo;

	let pinnedCardId = pinnedCardsId?.[0];
	let pinnedCardTitle = pinnedCardSectionTitle || '';
	let genericSection =
		collectionSectionProductMap?.[COLLECTION_PAGE_SECTIONS.COLLECTION] ||
		{};
	let carouselSections = [];

	if (collectionSectionProductMap?.[COLLECTION_PAGE_SECTIONS.CAROUSEL]) {
		const productMapCarouselSections = collectionSectionProductMap[
			COLLECTION_PAGE_SECTIONS.CAROUSEL
		].map(section => ({
			...section,
			lazyContainerId: getSectionContainerId({
				type: LAZY_COMPONENT_SECTION_WRAPPER_PREFIX,
				title: section.title,
			}),
		}));

		carouselSections = productMapCarouselSections;
	}

	useEffect(() => {
		storeLastVisitedCollection(collectionsInfo);
	}, [collectionsInfo]);

	const { linkTexts, linkUrls } = getBreadcrumbsForCollectionPage({
		collection: collectionsInfo,
		city,
		lang,
	});
	const shouldShowBlogsSection =
		id === BROADWAY_COLLECTION_ID || id === LTD_COLLECTION_ID
			? blogPosts.length >= 3
			: blogPosts.length >= 1;

	const collectionVideoInfo: CollectionVideo = {
		url: videos?.[0]?.url,
		fallbackImage: { url: heroImageUrl, altText: collectionDisplayName },
	};

	const getCollectionRating = () => {
		if (!shouldShowCollectionRating(ratingsInfo)) return null;
		const { averageRating, ratingsCount } = ratingsInfo;
		return (
			<p className={'collection-ratings'}>
				<StarSvg
					className={'rating-star'}
					role='img'
					aria-hidden='true'
				/>
				<LSpan className={'average-rating'} aria-hidden='true'>
					{averageRating.toPrecision(2)}
				</LSpan>
				<LSpan className={'ratings-count'} aria-hidden='true'>
					({getLocalizedCount(ratingsCount, lang)})
				</LSpan>
				<span className={'sr-only'}>
					Rated {averageRating.toPrecision(2)} out of 5.0 from{' '}
					{ratingsCount} {strings.RATINGS.plural}.
				</span>
			</p>
		);
	};

	useEffect(() => {
		sendVariableToDataLayer({
			name: ANALYTICS_PROPERTIES.IS_PINNED_CARD_PRESENT,
			value: !!pinnedCardId,
		});
		sendVariableToDataLayer({
			name: ANALYTICS_PROPERTIES.IS_VIDEO_PRESENT,
			value: !!videos?.length,
		});
	}, []);

	const hasCarouselSections = !!carouselSections.length;
	const { product_id, utm_source, utm_medium } = query;

	let highlightTGID;

	if (isValidUTM(product_id, utm_source, utm_medium)) {
		highlightTGID = Number(product_id);
	}

	const hasValidHighlightedTGID = useSelector(state => {
		const { primaryCollection } =
			getProductCard(state, highlightTGID) ?? {};
		return id === primaryCollection?.id;
	});

	let filteredProductIdList = [...productIds];

	if (hasValidHighlightedTGID && useOldDesign) {
		if (!hasCarouselSections) {
			let updatedProductIdList = productIds.filter(
				id => id !== highlightTGID,
			);

			if (pinnedCardId && highlightTGID !== pinnedCardId) {
				updatedProductIdList.unshift(pinnedCardId);
			}

			filteredProductIdList = updatedProductIdList;
		} else {
			const updatedCarouselSections = carouselSections
				.map(({ tourGroupIds, ...section }) => ({
					...section,
					tourGroupIds: tourGroupIds?.filter(
						id => id !== highlightTGID,
					),
				}))
				.filter(section => section.tourGroupIds?.length); // Filters out empty arrays

			carouselSections = updatedCarouselSections;
		}

		pinnedCardId = highlightTGID;
		pinnedCardTitle = '';
	}

	const dateFilters = [
		{
			text: strings.ALL_DATES,
			value: ECollectionCardFilter.ALL,
			showIcon: true,
			icon: 'CALENDAR',
		},
		{
			text: strings.TODAY,
			value: ECollectionCardFilter.TODAY,
		},
		{
			text: strings.TOMORROW,
			value: ECollectionCardFilter.TOMORROW,
		},
	];

	const finalProductIdList = useMemo(() => {
		if (!hasValidHighlightedTGID || useOldDesign)
			return filteredProductIdList;

		let list = [...productIds];

		const idIndex = list.indexOf(highlightTGID);

		if (idIndex > -1) {
			const highlightedTGID = list.splice(idIndex, 1)[0];
			list.unshift(highlightedTGID);
		}

		return list;
	}, [productIds, highlightTGID, hasValidHighlightedTGID, useOldDesign]);

	const dateFilterValues = {
		today: dayjs().format('YYYY-MM-DD'),
		tomorrow: dayjs().add(1, 'day').format('YYYY-MM-DD'),
	};

	const { availableProductIds, availableFilters, fetchingData } =
		useAvailabilityFilter(
			finalProductIdList,
			dateFilterValues.today,
			dateFilterValues.tomorrow,
			productFilter,
			!isUser || useOldDesign,
		);

	const trackDateFilterApplied = (filter: ECollectionCardFilter) => {
		const selectedDate = dateFilterValues[filter];

		trackEvent({
			eventName: 'Date Filter Applied',
			'Date Selected': selectedDate,
		});
	};

	useEffect(() => {
		if (fetchingData && productFilter === ECollectionCardFilter.ALL) return;

		trackDateFilterApplied(productFilter);
		setIsLoadingCards(true);

		const timer = setTimeout(() => {
			setIsLoadingCards(false);
		}, 500);

		return () => clearTimeout(timer);
	}, [fetchingData, productFilter]);

	useEffect(() => {
		const filters = availableFilters.filter(
			dateFilter => dateFilter !== ECollectionCardFilter.ALL,
		);

		if (filters.length) {
			trackEvent({
				eventName: 'Date Filter Pill Shown',
				'Filter Type': filters
					.map(dateFilter => dateFilter.toLocaleUpperCase())
					.join(', '),
			});
		}
	}, [availableFilters]);

	const handleProductCardInfoClick = (productId: number) => {
		setHighlightTourId(productId);
	};

	const { showFloatingActionButton, trackViewAllExperiencesCTA } =
		useFloatingActionButton(experiencesSectionRef, {
			[ANALYTICS_PROPERTIES.COLLECTION_ID]: id,
			[ANALYTICS_PROPERTIES.COLLECTION_NAME]: displayName,
			[ANALYTICS_PROPERTIES.CITY]: cityCode,
			[ANALYTICS_PROPERTIES.PAGE_TYPE]: PAGE_TYPE.COLLECTION,
			[ANALYTICS_PROPERTIES.PLATFORM_NAME]: PLATFORM_NAME.MOBILE,
		});

	const scrollToExperiencesSection = () => {
		if (experiencesSectionRef.current) {
			const offset = 24;
			const elementPosition =
				experiencesSectionRef.current.getBoundingClientRect().top;
			const offsetPosition =
				elementPosition + window.pageYOffset - offset;

			setTimeout(() => {
				window.scrollTo({
					top: offsetPosition - offset,
					behavior: 'smooth',
				});
			}, 150);
		}
	};

	const hasOverview =
		attractionAndMustSeeFeatures?.length &&
		attractionAndMustSeeFeatures?.length > 0;

	const productFlowExperimentVariant = useSelector(state =>
		getProductFlowExperimentBucket(state),
	);

	const productBoostersExperimentVariant = useSelector(state =>
		getProductBoostersExperimentBucket(state),
	);

	useEffect(() => {
		if (productFlowExperimentVariant) {
			trackEvent({
				eventName: ANALYTICS_EVENTS.EXPERIMENT_VIEWED,
				[ANALYTICS_PROPERTIES.EXPERIMENT_NAME]:
					EXPERIMENT_NAMES.PRODUCT_FLOW_EXPERIMENT,
				[ANALYTICS_PROPERTIES.EXPERIMENT_VARIANT]:
					productFlowExperimentVariant,
			});
		}
		if (productBoostersExperimentVariant && lang === DEFAULT_LANG) {
			trackEvent({
				eventName: ANALYTICS_EVENTS.EXPERIMENT_VIEWED,
				[ANALYTICS_PROPERTIES.EXPERIMENT_NAME]:
					EXPERIMENT_NAMES.PRODUCT_BOOSTERS_EXPERIMENT,
				[ANALYTICS_PROPERTIES.EXPERIMENT_VARIANT]:
					productBoostersExperimentVariant,
			});
		}
	}, [productFlowExperimentVariant, productBoostersExperimentVariant, lang]);

	const styles = collectionsPageRecipe({
		showFloatingActionButton,
	});

	return (
		<CollectionWrapper ref={collectionWrapperRef}>
			<HelmetUtilities {...helmetFunctions} />

			<Conditional if={isPoiCollection || isDayTripCollection}>
				<div className={styles.floatingActionButtonContainer}>
					<Button
						as='button'
						variant='primary'
						size='small'
						btnType='black'
						state='default'
						icon={
							<Chevron
								orientation='up'
								strokeColor='white'
								height={16}
								width={16}
							/>
						}
						iconPosition='trailing'
						onClick={event => {
							event.stopPropagation();
							trackViewAllExperiencesCTA();
							scrollToExperiencesSection();
						}}
						primaryText={strings.CPEX_VIEW_ALL}
						className={styles.floatingActionButton}
					/>
				</div>

				<CuratedCollectionHeader
					id={id}
					poiCount={productIds.length}
					displayName={collectionDisplayName}
					subtext={subtext}
					cityCode={cityCode}
					image={heroImageUrl}
					video={videos[0]?.url}
					ratingsInfo={ratingsInfo}
					hasOverview={hasOverview}
					hasReviews={hasReviews}
					collectionRanking={collectionRanking}
					onOverviewClick={() => setShowOverview(true)}
					onReviewsClick={() => setShowReviewsSwipesheet(true)}
					onReadMoreClick={() => setShowDescription(true)}
				/>

				<CollectionReviewsSwipesheet
					collectionId={id}
					open={showReviewsSwipesheet}
					setOpen={setShowReviewsSwipesheet}
					onCtaClick={scrollToExperiencesSection}
					containerRef={collectionWrapperRef}
				/>
			</Conditional>

			<Conditional if={!isPoiCollection && !isDayTripCollection}>
				<BreadCrumbContainer>
					<BreadCrumb
						linkTexts={linkTexts}
						linkUrls={linkUrls}
						isMobile
					/>
				</BreadCrumbContainer>

				<OldCollectionHeader
					collectionDisplayName={collectionDisplayName}
					subtext={subtext}
					ratingsInfo={ratingsInfo}
					operatingSchedules={operatingSchedules}
					recommendedDuration={recommendedDuration}
					poiName={poiName}
					lang={lang}
				/>
			</Conditional>

			<Conditional if={pinnedCardId && useOldDesign}>
				<PinnedSection highlightedCard={hasValidHighlightedTGID}>
					<Conditional if={pinnedCardTitle}>
						<FeedSectionHeader
							title={pinnedCardTitle}
							headingType={'h2'}
							newDesignSystem
						/>
					</Conditional>
					<SpaceBlock className={'pinned-cards'} />
					<ProductCard
						id={pinnedCardId}
						key={pinnedCardId}
						video={
							!hasValidHighlightedTGID
								? collectionVideoInfo
								: undefined
						}
						parentIdentifier={createSanitisedIdentifer(
							pinnedCardTitle,
						)}
						carousel
						fullWidthCards
						isMobile
						isPinnedCard
						priority
						highlightedCard={hasValidHighlightedTGID}
					/>
				</PinnedSection>
			</Conditional>

			<Conditional if={showOverview}>
				<CollectionOverview
					poiInfo={poiInfo}
					personaAffinityTags={personaAffinityTags}
					highlights={attractionAndMustSeeFeatures}
					transportationOptions={transportationOptions}
					amenities={amenities}
					accessibility={accessibility}
					itemRestrictions={itemRestrictions}
					clothingRestrictions={clothingRestrictions}
					guestRestrictions={guestRestrictions}
					entrances={entrances}
					timingNotes={timingNotes}
					poiOpSchedules={poiOpSchedules}
					onClose={() => setShowOverview(false)}
					onCtaClick={scrollToExperiencesSection}
				/>
			</Conditional>

			<Conditional if={showDescription}>
				<CollectionDescriptionSwipesheet
					label={collectionDisplayName}
					description={subtext}
					onClose={() => setShowDescription(false)}
					onCtaClick={scrollToExperiencesSection}
				/>
			</Conditional>

			<Conditional if={!useOldDesign}>
				<RevampedCardSection ref={experiencesSectionRef}>
					<Conditional if={availableFilters.length}>
						<RevampedFilterSection>
							{dateFilters.map(filter => {
								const { text, value, showIcon, icon } = filter;
								return (
									<Pill
										key={value}
										text={text}
										isActive={productFilter === value}
										icon={icon ?? ''}
										showIcon={showIcon ?? false}
										handleClick={() =>
											productFilter !== value &&
											setProductFilter(value)
										}
									/>
								);
							})}
						</RevampedFilterSection>
					</Conditional>

					<Conditional if={fetchingData && !availableFilters.length}>
						<SkeletonLoader
							height='34px'
							width='240px'
							borderRadius='1000px'
						/>
					</Conditional>

					<Conditional
						if={productFilter === ECollectionCardFilter.ALL}
					>
						{finalProductIdList.map((productId, index) => (
							<CollectionProductCard
								key={productId}
								id={productId}
								userPickPinnedCard={
									hasValidHighlightedTGID &&
									productId === highlightTGID
								}
								productCardPosition={index + 1}
								onInfoClick={handleProductCardInfoClick}
								collectionId={id}
							/>
						))}
					</Conditional>

					<Conditional
						if={
							isLoadingCards &&
							productFilter !== ECollectionCardFilter.ALL
						}
					>
						{Array.from(
							{ length: finalProductIdList.length },
							(_, i) => (
								<SkeletonLoader
									key={i}
									height='400px'
									width='100%'
									borderRadius='16px'
								/>
							),
						)}
					</Conditional>

					<Conditional
						if={
							!isLoadingCards &&
							productFilter !== ECollectionCardFilter.ALL
						}
					>
						<RenderOneOf
							positionalConditions={[
								availableProductIds.length,
								!availableProductIds.length,
							]}
						>
							<>
								{availableProductIds.map((productId, index) => (
									<CollectionProductCard
										key={productId}
										id={productId}
										userPickPinnedCard={
											hasValidHighlightedTGID &&
											productId === highlightTGID
										}
										productCardPosition={index + 1}
										onInfoClick={handleProductCardInfoClick}
									/>
								))}
							</>

							<RevampedEmptySection>
								<HOGuestBusStop />
								<div>
									<LH3>
										{strings.INVENTORY_UNAVAILABLE.HEADING}
									</LH3>
									<LP>
										{strings.INVENTORY_UNAVAILABLE.MESSAGE}
									</LP>
								</div>

								<Conditional if={availableFilters.length}>
									<Button
										as='button'
										btnType='primary'
										variant='primary'
										primaryText={
											strings.INVENTORY_UNAVAILABLE.CTA
										}
										onClick={() =>
											setProductFilter(
												ECollectionCardFilter.ALL,
											)
										}
										data-qa-marker='inventory-unavailable-cta'
										data-qa-id='inventory-unavailable-cta'
									/>
								</Conditional>
							</RevampedEmptySection>
						</RenderOneOf>
					</Conditional>
				</RevampedCardSection>
			</Conditional>

			<Conditional if={hasCarouselSections && useOldDesign}>
				<CarouselSectionContainer>
					<Conditional if={carouselSections?.length >= 4}>
						<SectionsTabCarousel
							showIcons={false}
							sectionTabsInfo={carouselSections}
							topOffset={136}
							onOverrideLazyload={onOverrideLazyload}
							resetAtTop
						/>
					</Conditional>

					{carouselSections.map((section, index) => {
						const { title, tourGroupIds, type, lazyContainerId } =
							section;
						if (tourGroupIds && tourGroupIds.length > 0) {
							const elementId = `${type}_${title.replace(
								/ /g,
								'_',
							)}`;
							const shouldRenderWithPriority =
								!pinnedCardId && index === 0;
							return (
								<LazyComponent
									key={elementId}
									target={
										shouldRenderWithPriority
											? 'NONE'
											: 'USER'
									}
									id={lazyContainerId}
								>
									<div
										id={elementId}
										className={'carousel-sections'}
									>
										<FeedSectionHeader
											title={title}
											headingType={'h2'}
											newDesignSystem
										/>
										<RevampedProductCardGrid
											productIds={tourGroupIds}
											showCityName={false}
											parentIdentifier={createSanitisedIdentifer(
												`${title}-${elementId}`,
											)}
											hasPriorityImage={
												shouldRenderWithPriority
											}
										/>
									</div>
								</LazyComponent>
							);
						}
						return null;
					})}
				</CarouselSectionContainer>
			</Conditional>

			<Conditional
				if={genericSection.tourGroupIds?.length && useOldDesign}
			>
				<LazyComponent target={'NONE'}>
					<ExploreSectionContainer className='explore-collections'>
						<Conditional if={totalItems || isLoading}>
							<>
								<FeedSectionHeader
									title={
										genericSection.title ??
										strings.COLLECTIONS_PAGE.TOP_EXPERIENCES
									}
									headingType={'h2'}
									newDesignSystem
								/>
								<SpaceBlock />
							</>
						</Conditional>
						<ProductCardGrid
							isCollectionGrid
							collectionId={id}
							listNameInAnalytics={displayName}
							location={location}
							productIds={filteredProductIdList}
							pageSortingParams={pageSortingParams}
							isLoading={isLoading}
							nextPageUrl={nextPageUrl}
							showCityName={false}
							cityCode={cityCode}
							setPageSortingParams={setPageSortingParams}
							totalItems={totalItems}
							isMobile
							eagerLoadFirstImage={!pinnedCardId}
							parentIdentifier={createSanitisedIdentifer(
								`${genericSection.title}-${id}`,
							)}
						/>
					</ExploreSectionContainer>
				</LazyComponent>
			</Conditional>

			<Conditional if={highlightTourId}>
				<CollectionSwipeSheet
					id={highlightTourId}
					onCloseSwipeSheet={() => setHighlightTourId(null)}
				/>
			</Conditional>

			<Conditional if={!useOldDesign && isDayTripCollection}>
				<LazyComponent>
					<NearByDestinationsSection
						id={String(id)}
						cityCode={cityCode}
						isDesktop={false}
						subCategoryId={SUB_CATEGORY_ID_DAY_TRIPS}
					/>
				</LazyComponent>
			</Conditional>

			<Conditional if={visitingTips?.length >= 1}>
				<LazyComponent>
					<ProTipsSection tipsList={visitingTips} />
				</LazyComponent>
			</Conditional>
			<LazyComponent>
				<TopAttractionSection
					onScrollIntoView={trackSimilarThingsView}
					cityName={displayName}
					lang={lang}
					cityCode={currentCityCode}
					currentCollectionId={id}
					attractionsCountLimit={15}
					useSimilarCollections
				/>
			</LazyComponent>
			<Conditional if={aboutPoiDescription}>
				<LazyComponent>
					<ExploreSectionContainer className='about-poi'>
						<AboutPoiSection
							description={aboutPoiDescription}
							personaTags={personaAffinityTags}
							quickInfoPoints={quickInfo}
							poiName={poiName}
						/>
					</ExploreSectionContainer>
				</LazyComponent>
			</Conditional>
			<Conditional if={funFacts?.length}>
				<LazyComponent>
					<FunFactsSection funFacts={funFacts} />
				</LazyComponent>
			</Conditional>
			<Conditional if={topReasonsToVisits?.length >= 2}>
				<LazyComponent>
					<ExploreSectionContainer className='why-visit'>
						<WhyVisitSection
							poiName={poiName}
							reasonsList={topReasonsToVisits}
						/>
					</ExploreSectionContainer>
				</LazyComponent>
			</Conditional>
			<Conditional
				if={
					attractionAndMustSeeFeatures &&
					attractionAndMustSeeFeatures?.filter(
						highlightObj => !!highlightObj.imageUrl,
					)?.length >= 2
				}
			>
				<LazyComponent>
					<ExploreSectionContainer className='highlights'>
						<CollectionHighlightSection
							highlights={attractionAndMustSeeFeatures}
						/>
					</ExploreSectionContainer>
				</LazyComponent>
			</Conditional>
			<Conditional if={transportationOptions?.length}>
				<LazyComponent>
					<ExploreSectionContainer className='plan-your-visit'>
						<FeedSectionHeader
							title={strings.PLAN_YOUR_VISIT}
							headingType={'h2'}
						/>
						<PlanYourVisitSection
							poiName={poiName}
							location={poiLocation}
							transportationOptions={transportationOptions}
							amenities={amenities}
							accessibility={accessibility}
							itemRestrictions={itemRestrictions}
							clothingRestrictions={clothingRestrictions}
							guestRestrictions={guestRestrictions}
							entrances={entrances}
							timingNotes={timingNotes}
							poiOpSchedules={poiOpSchedules}
						/>
					</ExploreSectionContainer>
				</LazyComponent>
			</Conditional>
			<Conditional
				if={shouldShowBlogsSection && isBlogSupportedLang(lang)}
			>
				<LazyComponent>
					<BlogsSection
						posts={blogPosts}
						pageType={pageType}
						collectionId={id}
					/>
				</LazyComponent>
			</Conditional>
			<LazyComponent>
				<ThingsToDoSection
					onScrollIntoView={trackBrowseByThemesView}
					cityDisplayName={displayName}
					cityCode={currentCityCode}
					lang={lang}
					isOnCollectionPage
					isMobile
					showStarredCategories
				/>
			</LazyComponent>
			<LazyComponent>
				<ReviewSection
					collectionId={id}
					isMobile
					lang={lang}
					city={cityCode !== currentCityCode ? currentCityCode : null}
					onScrollIntoView={trackReviewsView}
				/>
			</LazyComponent>
			<Conditional if={slices && !poiInfo}>
				<LongFormContent
					slices={slices}
					lfcSuffixOverride={lfcSuffixOverride}
					entityDisplayName={collectionDisplayName}
					wrapInFAQSchema={wrapInFAQSchema}
				/>
			</Conditional>
			<Conditional if={nearByCityCodes?.length}>
				<LazyComponent>
					<FeedSectionContainer>
						<FeedSectionHeader
							headingType='h2'
							title={strings.NEARBY_CITIES_TO_EXPLORE}
						/>
						<HorizontalCityCardList
							paramLang={lang}
							cityCodes={nearByCityCodes}
							citiesMap={citiesMap}
							isNearbyCities
							showViewAll
							showChevron
							onScrollIntoView={trackNearbyCitiesView}
						/>
					</FeedSectionContainer>
				</LazyComponent>
			</Conditional>

			<Conditional if={isPoiCollection || isDayTripCollection}>
				<LazyComponent className={breadCrumbWrapperStyles}>
					<BreadCrumb
						linkTexts={linkTexts}
						linkUrls={linkUrls}
						isMobile
					/>
					<SpaceBlock />
				</LazyComponent>
			</Conditional>

			<LazyComponent>
				<DownloadSection />
			</LazyComponent>
			<LazyComponent>
				<WhyHeadoutStrip className='is-collections-page' />
			</LazyComponent>
		</CollectionWrapper>
	);
};

export default connect(mapStateToProps, mapDispatchToProps)(CollectionsPage);
