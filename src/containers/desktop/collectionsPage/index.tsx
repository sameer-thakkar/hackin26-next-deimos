// @ts-nocheck
import { useCallback, useEffect, useRef, useState } from 'react';
import { connect, useSelector } from 'react-redux';
import dynamic from 'next/dynamic';
import classNames from 'classnames';

/* eslint-disable-next-line no-restricted-imports */
import { Button } from '@headout/eevee';
import type { TSwiperRefActions } from '@headout/espeon/components/common/CustomSwiper';

import withCookies from 'HOC/withCookies';

import { BrandLoader } from 'Components/common/brandLoader';
import BreadCrumb from 'Components/common/breadCrumb';
import Conditional from 'Components/common/conditional';
import CuratedCollectionHeader from 'Components/common/curatedCollectionHeader';
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import Image from 'Components/common/image';
import LazyComponent from 'Components/common/lazyComponent';
import LH1 from 'Components/common/localizedTags/localizedHeading1';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import RenderOneOf from 'Components/common/renderOneOf';
import CollectionOverview from 'Components/desktop/collectionOverview';

import { Chevron } from 'Assets/commonSvgs';
import { StarSvg } from 'Assets/svg/feedPage';

import useABTesting from 'Hooks/useABTesting';
import { useFloatingActionButton } from 'Hooks/useFloatingActionButton';
import { usePopupTracking } from 'Hooks/usePopupTracking';
import { useSwiperArrows } from 'Hooks/useSwiperArrows';
import {
	sendVariableToDataLayer,
	storeLastVisitedCollection,
} from 'Utils/analytics';
import { getProductListDetails } from 'Utils/categoryUtils';
import { getSectionContainerId } from 'Utils/cityUtils';
import {
	getAboutSectionPoiInfo,
	getBreadcrumbsForCollectionPage,
	isValidTTDParams,
	mapDispatchToProps,
	mapStateToProps,
	shouldResolveCollectionHeaderExperiment,
	shouldShowCollectionRating,
	showRevampedCollectionHeaderVariant,
} from 'Utils/collectionsUtils';
import {
	createSanitisedIdentifer,
	isBlogSupportedLang,
	truncateNumber,
	truncateWithEllipsis,
} from 'Utils/gen';
import HelmetUtilities from 'Utils/helmetUtils';
import {
	getCollectionCitiesRanking,
	getCollectionReviews,
	getCurrentCity,
	getProductCard,
	isBot,
} from 'Utils/stateUtils';

import { type Videos } from 'ReduxTypes/collection';

import { ANALYTICS_PROPERTIES, PLATFORM_NAME } from 'Constants/analytics';
import {
	BROADWAY_COLLECTION_ID,
	COLLECTION_PAGE_SECTIONS,
	COOKIE,
	LAZY_COMPONENT_SECTION_WRAPPER_PREFIX,
	LTD_COLLECTION_ID,
	NEXT_NEW_PRODUCTS_PAGINATION,
	PAGE_TYPE,
	PRODUCTS_GRID_DEFAULT_COUNT,
	UserProfileTypes,
} from 'Constants/constants';
import { EXPERIMENT_NAMES } from 'Constants/experiments';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';

import {
	BigSpaceBlock,
	BreadCrumbContainer,
	collectionsPageRecipe,
	CollectionWrapper,
	HeadingSection,
	ImageWrapper,
	SectionContainer,
	SpaceBlock,
} from './styles';

const CollectionReviewsModal = dynamic(
	() =>
		import(
			/* webpackChunkName: 'CollectionReviewsModal' */ 'Components/desktop/collectionReviewsModal'
		),
	{
		ssr: false,
	},
);
const PinnedCard = dynamic(() => import('Containers/desktop/pinnedCard'));
const SectionsTabCarousel = dynamic(
	() => import('Components/desktop/sectionsTabCarousel'),
);
const ProductCardList = dynamic(
	() => import('Components/common/productCardList'),
);
const FullWidthProductCard = dynamic(
	() =>
		import(
			/* webpackChunkName: 'FullWidthProductCard' */ 'Containers/desktop/fullWidthProductCard'
		),
);
const ProductCardGrid = dynamic(
	() => import('Components/common/productCardGrid'),
);
const BlogsSection = dynamic(() => import('Components/common/blogsSection'));
const LongFormContent = dynamic(
	() => import('Components/common/longFormContent'),
);
const Video = dynamic(() => import('Components/common/video'));
const OperatingHourTag = dynamic(
	() => import('Components/common/operatingHourTag'),
);
const TopAttractionSection = dynamic(
	() => import('Components/desktop/topAttractionSection'),
);
const ReviewSection = dynamic(() => import('Components/common/reviewSection'));
const ThingsToDoSection = dynamic(
	() => import('Components/common/thingsToDoSection'),
);
const DownloadAppSection = dynamic(
	() => import('Components/desktop/downloadAppSection'),
);
const NearByCitiesCarousel = dynamic(
	() => import('Components/desktop/nearByCitiesCarousel'),
);
const NavigationButtons = dynamic(
	() => import('Components/desktop/navigationButtons'),
);
const AboutPoiSection = dynamic(
	() => import('Containers/common/aboutPoiSection'),
);
const CollectionHighlightSection = dynamic(
	() => import('Containers/common/lfcHighlightsSection'),
);
const WhyVisitSection = dynamic(
	() => import('Containers/common/whyVisitSection'),
);
const FunFactsSection = dynamic(
	() => import('Containers/common/funFactsSection'),
);
const ProTipsSection = dynamic(
	() => import('Components/common/proTipsSection'),
);
const PlanYourVisitSection = dynamic(
	() => import('Containers/common/planYourVisitSection'),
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
	onMountDispatch,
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

	const isUser = useSelector(state => !isBot(state));
	const shouldResolveHeaderVariant = shouldResolveCollectionHeaderExperiment({
		isUser,
		collectionType,
	});

	const headerVariant = useABTesting({
		EXPERIMENT_TYPE: EXPERIMENT_NAMES.REVAMPED_COLLECTION_HEADER,
		shouldResolveVariant: shouldResolveHeaderVariant,
	});

	const isRevampedHeader = showRevampedCollectionHeaderVariant({
		isUser,
		collectionType,
		headerVariant,
	});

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

	const isDistributionPartner =
		cookies?.[COOKIE.USER_PROFILE_TYPE] ===
		UserProfileTypes.DISTRIBUTION_PARTNER;

	useEffect(() => {
		const query = location?.query;
		onMountDispatch({
			id,
			lang,
			query,
			isDistributionPartner,
			limit: useOldDesign
				? NEXT_NEW_PRODUCTS_PAGINATION
				: PRODUCTS_GRID_DEFAULT_COUNT,
			...(useOldDesign && {
				includeUnavailable: true,
				includeCarouselSections: true,
			}),
		});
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

	if (isValidTTDParams(product_id, utm_source, utm_medium)) {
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

	const showBrandLoader =
		shouldResolveHeaderVariant && headerVariant === null;

	if ((isDistributionPartner && isFetching) || showBrandLoader)
		return <BrandLoader isLoading />;

	const styles = collectionsPageRecipe({
		isDesktop: true,
		showFloatingActionButton,
	});

	return (
		<>
			<CollectionWrapper>
				<HelmetUtilities {...helmetFunctions} />

				<Conditional if={!isRevampedHeader}>
					<BreadCrumbContainer>
						<BreadCrumb linkTexts={linkTexts} linkUrls={linkUrls} />
					</BreadCrumbContainer>

					<HeadingSection>
						<div className='content-container'>
							<div className={ratingsOHClassNames}>
								<CollectionRating
									showCollectionRating={showCollectionRating}
									ratingsInfo={ratingsInfo}
								/>
							</div>

							<LH1 className={'collection-name'}>
								{collectionDisplayName}
							</LH1>

							<Conditional if={subtext}>
								<LSpan className={'collection-desc'}>
									{truncateWithEllipsis({
										text: subtext,
										limit: 400,
									})}
								</LSpan>

								<Conditional
									if={
										operatingSchedules?.length ||
										recommendedDuration
									}
								>
									<hr className='operating-hour-tag-content-separator' />
									<OperatingHourTag
										operatingSchedules={operatingSchedules}
										recommendedDuration={
											recommendedDuration
										}
										poiName={poiName}
										lang={lang}
									/>
								</Conditional>
							</Conditional>
						</div>

						<ImageWrapper>
							{videos?.length ? (
								<Video
									url={videos[0].url}
									fallbackImage={{
										url: heroImageUrl,
										altText: collectionDisplayName,
									}}
									width={588}
									height={300}
									shouldVideoPlay={true}
									isBanner={true}
									eventTracking={true}
									responsive={true}
									aria={{
										label: collectionDisplayName,
									}}
								/>
							) : (
								<Image
									alt={collectionDisplayName}
									src={heroImageUrl}
									layout={'responsive'}
									width={588}
									height={300}
									density={1}
									priority
								/>
							)}
						</ImageWrapper>
					</HeadingSection>
				</Conditional>

				<Conditional if={isRevampedHeader}>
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
						$isRevampedHeader={isRevampedHeader}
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
							/>
						))}
					</SectionContainer>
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
							<FeedSectionHeader
								title={
									poiName &&
									strings.formatString(
										strings.ABOUT_POI_NAME,
										poiName,
									)
								}
								headingType={'h2'}
							/>
							<AboutPoiSection
								description={aboutPoiDescription}
								personaTags={personaAffinityTags}
								quickInfoPoints={quickInfo}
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
						cityDisplayName={displayName}
						cityCode={currentCityCode}
						lang={lang}
						showStarredCategories
					/>
				</LazyComponent>
				<LazyComponent>
					<ReviewSection
						collection={id}
						isDesktop
						city={
							cityCode !== currentCityCode
								? currentCityCode
								: null
						}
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
							<NearByCitiesCarousel />
						</SectionContainer>
					</LazyComponent>
				</Conditional>

				<Conditional if={isRevampedHeader}>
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
				<DownloadAppSection isMid={true} languageCode={lang} />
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

const CollectionRating = ({ showCollectionRating, ratingsInfo }) => {
	if (!showCollectionRating) return null;

	const { averageRating, ratingsCount } = ratingsInfo;
	return (
		<p className={'collection-ratings'}>
			<StarSvg width={16} height={16} role='img' aria-hidden='true' />
			<LSpan className={'average-rating'} aria-hidden='true'>
				{averageRating.toPrecision(2)}
			</LSpan>
			<LSpan className={'ratings-count'} aria-hidden='true'>
				({truncateNumber(ratingsCount)} {strings.RATINGS.plural})
			</LSpan>
			<span className={'sr-only'}>
				Rated {averageRating.toPrecision(2)} out of 5.0 from{' '}
				{ratingsCount} {strings.RATINGS.plural}.
			</span>
		</p>
	);
};

export default connect(
	mapStateToProps,
	mapDispatchToProps,
)(withCookies(CollectionsPage));
