// @ts-nocheck
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { connect, useSelector } from 'react-redux';
import dynamic from 'next/dynamic';
import classNames from 'classnames';

/* eslint-disable-next-line no-restricted-imports */
import { Button } from '@headout/eevee';
import type { TSwiperRefActions } from '@headout/espeon/components/common/CustomSwiper';

import withCookies from 'HOC/withCookies';

import BreadCrumb from 'Components/common/breadCrumb';
import Conditional from 'Components/common/conditional';
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import LazyComponent from 'Components/common/lazyComponent';
import RenderOneOf from 'Components/common/renderOneOf';
import CollectionOverview from 'Components/desktop/collectionOverview';

import { Chevron } from 'Assets/commonSvgs';

import { useFloatingActionButton } from 'Hooks/useFloatingActionButton';
import { usePopupTracking } from 'Hooks/usePopupTracking';
import { useSwiperArrows } from 'Hooks/useSwiperArrows';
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

import {
	BigSpaceBlock,
	BreadCrumbContainer,
	collectionsPageRecipe,
	CollectionWrapper,
	SectionContainer,
	SpaceBlock,
} from './styles';

const CuratedCollectionHeader = dynamic(
	() =>
		import(
			/* webpackChunkName: 'CuratedCollectionHeader' */ 'Components/common/curatedCollectionHeader'
		),
);
const OldCollectionHeader = dynamic(
	() =>
		import(
			/* webpackChunkName: 'OldCollectionHeader' */ 'Components/desktop/oldCollectionHeader'
		),
);
const CollectionReviewsModal = dynamic(
	() =>
		import(
			/* webpackChunkName: 'CollectionReviewsModal' */ 'Components/desktop/collectionReviewsModal'
		),
	{
		ssr: false,
	},
);
const PinnedCard = dynamic(
	() =>
		import(
			/* webpackChunkName: 'PinnedCard' */ 'Containers/desktop/pinnedCard'
		),
);
const SectionsTabCarousel = dynamic(
	() =>
		import(
			/* webpackChunkName: 'SectionsTabCarousel' */ 'Components/desktop/sectionsTabCarousel'
		),
);
const ProductCardList = dynamic(
	() =>
		import(
			/* webpackChunkName: 'ProductCardList' */ 'Components/common/productCardList'
		),
);
const FullWidthProductCard = dynamic(
	() =>
		import(
			/* webpackChunkName: 'FullWidthProductCard' */ 'Containers/desktop/fullWidthProductCard'
		),
);
const ProductCardGrid = dynamic(
	() =>
		import(
			/* webpackChunkName: 'productCardGrid' */ 'Components/common/productCardGrid'
		),
);
const BlogsSection = dynamic(
	() =>
		import(
			/* webpackChunkName: 'blogsSection' */ 'Components/common/blogsSection'
		),
);
const LongFormContent = dynamic(
	() =>
		import(
			/* webpackChunkName: 'longFormContent' */ 'Components/common/longFormContent'
		),
);
const Video = dynamic(
	() => import(/* webpackChunkName: 'Video' */ 'Components/common/video'),
);
const OperatingHourTag = dynamic(
	() =>
		import(
			/* webpackChunkName: 'OperatingHourTag' */ 'Components/common/operatingHourTag'
		),
);
const TopAttractionSection = dynamic(
	() =>
		import(
			/* webpackChunkName: 'TopAttractionSection' */ 'Components/desktop/topAttractionSection'
		),
);
const ReviewSection = dynamic(
	() =>
		import(
			/* webpackChunkName: 'ReviewSection' */ 'Components/common/reviewSection'
		),
);
const ThingsToDoSection = dynamic(
	() =>
		import(
			/* webpackChunkName: 'thingsToDoSection' */ 'Components/common/thingsToDoSection'
		),
);
const DownloadAppSection = dynamic(
	() =>
		import(
			/* webpackChunkName: 'downloadAppSection' */ 'Components/common/downloadAppSection'
		),
);
const NearByCitiesCarousel = dynamic(
	() =>
		import(
			/* webpackChunkName: 'nearByCitiesCarousel' */ 'Components/desktop/nearByCitiesCarousel'
		),
);
const NavigationButtons = dynamic(
	() =>
		import(
			/* webpackChunkName: 'NavigationButtons' */ 'Components/desktop/navigationButtons'
		),
);
const AboutPoiSection = dynamic(
	() =>
		import(
			/* webpackChunkName: 'AboutPoiSection' */ 'Containers/common/aboutPoiSection'
		),
);
const CollectionHighlightSection = dynamic(
	() =>
		import(
			/* webpackChunkName: 'CollectionHighlightSection' */ 'Containers/common/lfcHighlightsSection'
		),
);
const WhyVisitSection = dynamic(
	() =>
		import(
			/* webpackChunkName: 'WhyVisitSection' */ 'Containers/common/whyVisitSection'
		),
);
const FunFactsSection = dynamic(
	() =>
		import(
			/* webpackChunkName: 'FunFactsSection' */ 'Containers/common/funFactsSection'
		),
);
const ProTipsSection = dynamic(
	() =>
		import(
			/* webpackChunkName: 'ProTipsSection' */ 'Components/common/proTipsSection'
		),
);
const PlanYourVisitSection = dynamic(
	() =>
		import(
			/* webpackChunkName: 'PlanYourVisitSection' */ 'Containers/common/planYourVisitSection'
		),
);
const NearByDestinationsSection = dynamic(
	() =>
		import(
			/* webpackChunkName: "NearByDestinationsSection" */ 'Components/common/nearByDestinationsSection'
		),
);

const CollectionsPage = ({
	collectionsInfo,
	collectionType,
	lang,
	location,
	prismicLongFormContent,
	paginationParams,
	productListInfo,
	helmetFunctions,
	cookies,
	isFetching,
	blogPosts,
	pageType,
	nearByCityCodes,
	onOverrideLazyload,
	poiInfo,
	query,
}) => {
	const [pageSortingParams, setPageSortingParams] =
		useState(paginationParams);
	useEffect(() => {
		setPageSortingParams(paginationParams);
	}, [paginationParams]);
	const { isLoading, nextPageUrl, productIds, totalItems } =
		getProductListDetails(productListInfo, pageSortingParams);
	const experiencesSectionRef = useRef<HTMLDivElement>(null);

	const {
		id,
		displayName: collectionDisplayName,
		collectionSectionProductMap,
		cityCode,
		subtext,
		heroImageUrl,
		ratingsInfo,
		videos,
		personaAffinityTags,
		useOldDesign,
	}: { videos: Videos } = collectionsInfo;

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

	const city = useSelector(state => getCurrentCity(state));
	const { displayName, cityCode: currentCityCode } = city;
	const { slices, lfcSuffixOverride, wrapInFAQSchema } =
		prismicLongFormContent || {};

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
		sendVariableToDataLayer({
			name: ANALYTICS_PROPERTIES.IS_PINNED_CARD_PRESENT,
			value: !!pinnedCardId,
		});
		sendVariableToDataLayer({
			name: ANALYTICS_PROPERTIES.IS_VIDEO_PRESENT,
			value: !!videos?.length,
		});
	}, []);

	const { linkTexts, linkUrls } = getBreadcrumbsForCollectionPage({
		collection: collectionsInfo,
		city,
		lang,
	});
	const shouldShowBlogsSection =
		id === BROADWAY_COLLECTION_ID || id === LTD_COLLECTION_ID
			? blogPosts.length >= 3
			: blogPosts.length >= 1;

	const showCollectionRating = shouldShowCollectionRating(ratingsInfo);
	const ratingsOHClassNames = classNames('ratings-oh', {
		'ratings-hidden': !showCollectionRating,
	});

	const hasCarouselSections = !!carouselSections?.length;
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

	if (hasValidHighlightedTGID) {
		if (useOldDesign) {
			if (!hasCarouselSections) {
				let updatedProductIdList = productIds.filter(
					id => id !== highlightTGID,
				);

				if (pinnedCardId && highlightTGID !== pinnedCardId) {
					updatedProductIdList.unshift(pinnedCardId);
				}

				filteredProductIdList = updatedProductIdList;
			} else {
				carouselSections = carouselSections
					.map(({ tourGroupIds, ...section }) => ({
						...section,
						tourGroupIds: tourGroupIds?.filter(
							id => id !== highlightTGID,
						),
					}))
					.filter(section => section.tourGroupIds?.length); //filters out empty arrays
			}

			pinnedCardId = highlightTGID;
			pinnedCardTitle = '';
		} else {
			const idIndex = filteredProductIdList.indexOf(highlightTGID);

			if (idIndex > -1) {
				const highlightedTGID = filteredProductIdList.splice(
					idIndex,
					1,
				)[0];
				filteredProductIdList.unshift(highlightedTGID);
			}
		}
	}

	if (useOldDesign && filteredProductIdList.includes(pinnedCardId)) {
		filteredProductIdList = filteredProductIdList.filter(
			id => id !== pinnedCardId,
		);
	}

	const hasOverview =
		attractionAndMustSeeFeatures?.length &&
		attractionAndMustSeeFeatures?.length > 0;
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

	const scrollToExperiencesSection = useCallback(() => {
		if (experiencesSectionRef.current) {
			const scrollTopOffset = 160;
			const elementPosition =
				experiencesSectionRef.current.getBoundingClientRect().top +
				window.scrollY;
			const offsetPosition = elementPosition - scrollTopOffset;

			window.scrollTo({
				top: offsetPosition,
				behavior: 'smooth',
			});
		}
	}, []);

	const trackSimilarThingsView = useMemo(
		() =>
			trackSectionViews(
				ANALYTICS_EVENTS.COLLECTION_PAGE_SECTION_VIEWED,
				COLLECTION_PAGE.SIMILAR_THINGS_TO_DO,
				2, // Second section
			),
		[],
	);

	const trackBrowseByThemesView = useMemo(
		() =>
			trackSectionViews(
				ANALYTICS_EVENTS.COLLECTION_PAGE_SECTION_VIEWED,
				COLLECTION_PAGE.BROWSE_BY_THEMES,
				8, // Eighth section
			),
		[],
	);

	const trackReviewsView = useMemo(
		() =>
			trackSectionViews(
				ANALYTICS_EVENTS.COLLECTION_PAGE_SECTION_VIEWED,
				COLLECTION_PAGE.REVIEWS,
				9, // Ninth section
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

	const { showFloatingActionButton, trackViewAllExperiencesCTA } =
		useFloatingActionButton(experiencesSectionRef, {
			[ANALYTICS_PROPERTIES.COLLECTION_ID]: id,
			[ANALYTICS_PROPERTIES.COLLECTION_NAME]: displayName,
			[ANALYTICS_PROPERTIES.CITY]: cityCode,
			[ANALYTICS_PROPERTIES.PAGE_TYPE]: PAGE_TYPE.COLLECTION,
			[ANALYTICS_PROPERTIES.PLATFORM_NAME]: PLATFORM_NAME.DESKTOP,
		});

	const {
		showOverview,
		showDescription,
		showReviews: showReviewsModal,
		setShowOverview,
		setShowReviews: setShowReviewsModal,
		setShowDescription,
	} = usePopupTracking({
		collectionId: id,
		collectionName: displayName,
		isMobile: false,
	});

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
		isDesktop: true,
		showFloatingActionButton,
	});

	return (
		<>
			<CollectionWrapper>
				<HelmetUtilities {...helmetFunctions} />

				<Conditional if={!isPoiCollection && !isDayTripCollection}>
					<BreadCrumbContainer>
						<BreadCrumb linkTexts={linkTexts} linkUrls={linkUrls} />
					</BreadCrumbContainer>

					<OldCollectionHeader
						collectionDisplayName={collectionDisplayName}
						subtext={subtext}
						heroImageUrl={heroImageUrl}
						videos={videos}
						ratingsInfo={ratingsInfo}
						operatingSchedules={operatingSchedules}
						recommendedDuration={recommendedDuration}
						poiName={poiName}
						lang={lang}
					/>
				</Conditional>

				<Conditional if={isPoiCollection || isDayTripCollection}>
					<div className={styles.floatingActionButtonContainer}>
						<Button
							as='button'
							variant='primary'
							size='medium'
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
						onReviewsClick={() => setShowReviewsModal(true)}
						onReadMoreClick={() => setShowDescription(true)}
					/>

					<Conditional if={hasOverview && showOverview}>
						<CollectionOverview
							poiInfo={poiInfo}
							personaAffinityTags={personaAffinityTags}
							highlights={attractionAndMustSeeFeatures}
							showModal={showOverview}
							handleClose={() => setShowOverview(false)}
						/>
					</Conditional>

					<Conditional if={hasReviews && showReviewsModal}>
						<CollectionReviewsModal
							collectionId={id}
							showModal={showReviewsModal}
							onClose={() => setShowReviewsModal(false)}
						/>
					</Conditional>
				</Conditional>

				<Conditional if={!useOldDesign}>
					<SectionContainer
						className={'product-cards'}
						ref={experiencesSectionRef}
						$isPoiCollection={
							isPoiCollection || isDayTripCollection
						}
					>
						{filteredProductIdList.map((productId, index) => (
							<FullWidthProductCard
								key={productId}
								id={productId}
								userPickPinnedCard={
									hasValidHighlightedTGID &&
									productId === highlightTGID
								}
								productCardPosition={index + 1}
								disableRatingsLabel={!ratingsInfo.showLabel}
								collectionId={id}
							/>
						))}
					</SectionContainer>
				</Conditional>

				<Conditional if={!useOldDesign && isDayTripCollection}>
					<LazyComponent>
						<SectionContainer
							className={'nearby-destinations-section'}
						>
							<NearByDestinationsSection
								id={String(id)}
								cityCode={cityCode}
								isDesktop
								subCategoryId={SUB_CATEGORY_ID_DAY_TRIPS}
							/>
						</SectionContainer>
					</LazyComponent>
				</Conditional>

				<Conditional if={pinnedCardId && useOldDesign}>
					<SectionContainer className={'pinned-cards'}>
						<Conditional if={pinnedCardTitle}>
							<FeedSectionHeader
								title={pinnedCardTitle}
								headingType={'h2'}
								newDesignSystem
							/>
						</Conditional>
						<PinnedCard
							userPickPinnedCard={hasValidHighlightedTGID}
							id={pinnedCardId}
							eagerLoadImage={!subtext}
						/>
					</SectionContainer>
				</Conditional>

				<Conditional if={useOldDesign}>
					<SectionContainer
						className={!pinnedCardId ? 'section-top-spacer' : ''}
						$marginTop={2.4}
					>
						<Conditional if={carouselSections?.length >= 4}>
							<SectionsTabCarousel
								isOnCollectionsPage
								sectionTabInfos={carouselSections}
								showIcons={false}
								onOverrideLazyload={onOverrideLazyload}
								topOffset={206}
								resetAtTop
								bgColor={
									!pinnedCardId
										? colors.TRANSPARENT
										: colors.WHITE
								}
							/>
						</Conditional>
						<Conditional
							if={carouselSections?.length < 4 && !!pinnedCardId}
						>
							<BigSpaceBlock />
						</Conditional>

						{carouselSections.map((section, index) => {
							const {
								title,
								tourGroupIds,
								type,
								lazyContainerId,
							} = section;
							const id = getSectionContainerId({ type, title });
							if (tourGroupIds && tourGroupIds.length > 0) {
								return (
									<LazyComponent
										key={lazyContainerId}
										id={lazyContainerId}
										target={index === 0 ? 'NONE' : 'USER'}
									>
										<SectionContainer
											id={id}
											className={'carousel-sections'}
										>
											<CarouselSectionList
												title={title}
												tourGroupIds={tourGroupIds}
											/>
										</SectionContainer>
									</LazyComponent>
								);
							}

							return null;
						})}
					</SectionContainer>
				</Conditional>

				<Conditional
					if={useOldDesign && genericSection.tourGroupIds?.length}
				>
					<LazyComponent>
						<SectionContainer className='section-top-spacer'>
							<FeedSectionHeader
								title={
									genericSection.title ??
									strings.COLLECTIONS_PAGE.TOP_EXPERIENCES
								}
								headingType={'h2'}
								newDesignSystem
							/>
							<SpaceBlock size={0.5} />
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
								parentIdentifier={createSanitisedIdentifer(
									genericSection.title,
								)}
							/>
						</SectionContainer>
					</LazyComponent>
				</Conditional>

				<RenderOneOf
					positionalConditions={[
						visitingTips?.length >= 1,
						!visitingTips?.length,
					]}
				>
					<LazyComponent>
						<ProTipsSection tipsList={visitingTips} />
					</LazyComponent>

					<SpaceBlock size={4} />
				</RenderOneOf>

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
						<SectionContainer className='about-poi'>
							<AboutPoiSection
								description={aboutPoiDescription}
								personaTags={personaAffinityTags}
								quickInfoPoints={quickInfo}
								poiName={poiName}
							/>
						</SectionContainer>
					</LazyComponent>
				</Conditional>

				<Conditional if={funFacts?.length}>
					<LazyComponent>
						<FunFactsSection
							poiName={poiName}
							funFacts={funFacts}
						/>
					</LazyComponent>
				</Conditional>

				<Conditional if={topReasonsToVisits?.length >= 2}>
					<LazyComponent>
						<SectionContainer className='why-visit'>
							<WhyVisitSection
								poiName={poiName}
								reasonsList={topReasonsToVisits}
							/>
						</SectionContainer>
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
						<SectionContainer className='highlights'>
							<CollectionHighlightSection
								highlights={attractionAndMustSeeFeatures}
							/>
						</SectionContainer>
					</LazyComponent>
				</Conditional>
				<Conditional
					if={transportationOptions && transportationOptions?.length}
				>
					<LazyComponent>
						<SectionContainer className='about-poi'>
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
						</SectionContainer>
					</LazyComponent>
				</Conditional>
				<Conditional
					if={shouldShowBlogsSection && isBlogSupportedLang(lang)}
				>
					<LazyComponent>
						<SectionContainer className='blogs-section'>
							<BlogsSection
								posts={blogPosts}
								pageType={pageType}
								collectionId={id}
							/>
						</SectionContainer>
					</LazyComponent>
				</Conditional>
				<LazyComponent>
					<ThingsToDoSection
						onScrollIntoView={trackBrowseByThemesView}
						cityDisplayName={displayName}
						cityCode={currentCityCode}
						lang={lang}
						showStarredCategories
					/>
				</LazyComponent>
				<LazyComponent>
					<ReviewSection
						collectionId={id}
						lang={lang}
						isMobile={false}
						city={
							cityCode !== currentCityCode
								? currentCityCode
								: null
						}
						onScrollIntoView={trackReviewsView}
					/>
				</LazyComponent>
				<Conditional if={slices && !poiInfo}>
					<LongFormContent
						slices={slices}
						lfcSuffixOverride={lfcSuffixOverride}
						entityDisplayName={collectionDisplayName}
						wrapInFAQSchema={wrapInFAQSchema}
						shouldOpenFirstAccordionPanel
					/>
				</Conditional>
				<Conditional if={nearByCityCodes?.length}>
					<LazyComponent>
						<SectionContainer className='nearby-cities-section'>
							<NearByCitiesCarousel
								onScrollIntoView={trackNearbyCitiesView}
							/>
						</SectionContainer>
					</LazyComponent>
				</Conditional>

				<Conditional if={isPoiCollection || isDayTripCollection}>
					<LazyComponent>
						<BreadCrumbContainer>
							<BreadCrumb
								linkTexts={linkTexts}
								linkUrls={linkUrls}
							/>
						</BreadCrumbContainer>
					</LazyComponent>
				</Conditional>
			</CollectionWrapper>
			<LazyComponent>
				<DownloadAppSection />
			</LazyComponent>
		</>
	);
};

const CarouselSectionList = ({ title, tourGroupIds }) => {
	const carouselRef = useRef<TSwiperRefActions>(null);
	const { showLeftArrow, showRightArrow, onSlideChanged } = useSwiperArrows();

	return (
		<>
			<FeedSectionHeader title={title} headingType={'h2'} newDesignSystem>
				<Conditional if={tourGroupIds?.length > 4}>
					<NavigationButtons
						showLeftArrow={showLeftArrow}
						showRightArrow={showRightArrow}
						prevSlide={carouselRef.current?.prevSlide}
						nextSlide={carouselRef.current?.nextSlide}
					/>
				</Conditional>
			</FeedSectionHeader>
			<ProductCardList
				productIds={tourGroupIds}
				showCityName={false}
				renderImagesInServer={false}
				productCarouselRef={carouselRef}
				onSlideChanged={onSlideChanged}
				parentIdentifier={createSanitisedIdentifer(title)}
			/>
		</>
	);
};

export default connect(
	mapStateToProps,
	mapDispatchToProps,
)(withCookies(CollectionsPage));
