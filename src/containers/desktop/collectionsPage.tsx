// @ts-nocheck
import { useEffect, useRef, useState } from 'react';
import { connect, useSelector } from 'react-redux';
import dynamic from 'next/dynamic';
import classNames from 'classnames';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import type { TSwiperRefActions } from '@headout/espeon/components';
import { COLORS } from '@headout/fresh-aer';

import withCookies from 'HOC/withCookies';

import { BrandLoader } from 'Components/common/brandLoader';
import BreadCrumb from 'Components/common/breadCrumb';
import Conditional from 'Components/common/conditional';
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import Image from 'Components/common/image';
import LazyComponent from 'Components/common/lazyComponent';
import LH1 from 'Components/common/localizedTags/localizedHeading1';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import RenderOneOf from 'Components/common/renderOneOf';

import { StarSvg } from 'Assets/svg/feedPage';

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
	shouldShowCollectionRating,
} from 'Utils/collectionsUtils';
import {
	createSanitisedIdentifer,
	isBlogSupportedLang,
	truncateNumber,
	truncateWithEllipsis,
} from 'Utils/gen';
import HelmetUtilities from 'Utils/helmetUtils';
import { getCurrentCity, getProductCard } from 'Utils/stateUtils';

import type { Videos } from 'ReduxTypes/collection';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	BROADWAY_COLLECTION_ID,
	COLLECTION_PAGE_SECTIONS,
	COOKIE,
	LAZY_COMPONENT_SECTION_WRAPPER_PREFIX,
	LTD_COLLECTION_ID,
	NEXT_NEW_PRODUCTS_PAGINATION,
	PRODUCTS_GRID_DEFAULT_COUNT,
	UserProfileTypes,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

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

/* Styled Components */
const CollectionWrapper = styled.div`
	display: flex;
	flex: 1;
	flex-direction: column;
	justify-content: flex-start;
	margin-bottom: 4.5rem;

	.feed-section-header-title {
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};
	}

	.dummy-box {
		min-width: 62.5rem;
		max-width: 75rem;
		height: 200px;
		width: 75rem;
		margin: 1px auto;
		background: #0f9c5e;
		display: flex;
		justify-content: center;
		align-items: center;
		font-size: 10px;
	}

	@media (min-width: 768px) {
		.blogs-section-container {
			margin: 2.25rem 0;
		}
	}
`;

const SpaceBlock = styled.div<{ size: number }>`
	width: 100%;
	height: ${({ size }) => size || 1.6}rem;
`;

const HeadingSection = styled.div`
	display: grid;
	grid-template-areas: 'content collection-image';
	grid-template-rows: 1fr;
	grid-template-columns: 1fr 36.75rem;
	grid-column-gap: 0.9375rem;
	width: 100%;
	max-width: 75rem;
	min-width: 62.5rem;
	margin: 1.5rem auto 0 auto;

	.content-container {
		grid-area: content;
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: flex-start;

		.collection-name {
			color: ${colors.GREY['44']};
			${getFontDetailsByLabel(TYPE_LABELS.DISPLAY_SMALL)};
		}

		.operating-hour-tag-content-separator {
			margin: 1rem 1.5rem 1rem 0;
			width: 100%;
			max-width: 26.25rem;
			background: ${colors.GREY.E2};
			border: none;
			height: 0.0625rem;
		}

		.ratings-oh {
			display: flex;
			align-items: center;
			gap: 1rem;
			margin-bottom: 0.5rem;
		}

		.oh-tag {
			position: relative;

			&::before {
				content: ' ';
				display: block;
				position: absolute;
				left: -0.5rem;
				top: 0.25rem;
				height: 0.75rem;
				border-left: 1px solid ${colors.GREY_DS.G6};
			}
		}

		.ratings-hidden .oh-tag {
			&::before {
				display: none;
			}
		}

		.collection-ratings {
			display: flex;
			align-items: center;
			column-gap: 0.25rem;
			margin-top: 0.5rem;

			svg {
				margin-top: 0.1625rem;
			}

			.average-rating {
				color: ${COLORS.TEXT.HEADOUT_CANDY_1};
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE_HEAVY)};
			}

			.ratings-count {
				color: ${colors.GREY_DS.G3};
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE)};
			}
		}

		.collection-desc {
			color: ${colors.GREY_DS.G2};
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)};
			margin: 1.5rem 1.5rem 0 0;
			max-width: 510px;
		}
	}
`;

const ImageWrapper = styled.div`
	grid-area: collection-image;
	display: flex;
	justify-self: end;
	box-shadow: 0px 12px 40px 20px rgba(0, 0, 0, 0.2);
	border-radius: 0.75rem;
	overflow: hidden;
	max-height: 18.75rem;

	img,
	video {
		border-radius: 0.75rem;
		overflow: hidden;
	}
`;

const BreadCrumbContainer = styled.div`
	width: 100%;
	max-width: 75rem;
	min-width: 62.5rem;
	margin: 2rem auto 0;
`;

const SectionContainer = styled.div<{ $marginTop: number }>`
	max-width: 75rem;
	min-width: 62.5rem;
	display: flex;
	margin: 0 auto;
	margin-top: ${({ $marginTop }) => `${$marginTop}rem`};
	flex-direction: column;
	width: 100%;

	&.headout-picks {
		margin: 4.5rem auto 3.75rem;
	}

	&.section-top-spacer {
		margin: 1rem auto 0;
	}

	&.pinned-cards {
		margin: 3rem auto 0 auto;
	}

	&.product-cards {
		margin: 6rem auto 0 auto;
		gap: 2.875rem;
	}

	&.carousel-sections {
		margin: 0 auto 3rem auto;
	}
	&.about-poi,
	&.why-visit,
	&.highlights {
		margin-block: 2.25rem;
	}

	&.blogs-section {
		margin: 0 auto -4.5rem;
	}

	&.nearby-cities-section {
		margin: 4.5rem auto 0;

		.cities-list-v2-scroll-wrapper {
			margin-bottom: 0;
		}
	}
`;

const BigSpaceBlock = styled.div`
	width: 100%;
	height: 2.5rem;
`;

const CollectionsPage = ({
	collectionsInfo,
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

	if (isDistributionPartner && isFetching) return <BrandLoader isLoading />;

	return (
		<>
			<CollectionWrapper>
				<HelmetUtilities {...helmetFunctions} />
				<BreadCrumbContainer>
					<BreadCrumb linkTexts={linkTexts} linkUrls={linkUrls} />
				</BreadCrumbContainer>
				<Conditional if={!subtext}>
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
							<SpaceBlock size={1.6} />
							<Conditional
								if={
									operatingSchedules?.length ||
									recommendedDuration
								}
							>
								<OperatingHourTag
									operatingSchedules={operatingSchedules}
									recommendedDuration={recommendedDuration}
									poiName={poiName}
									lang={lang}
								/>
							</Conditional>
						</div>
					</HeadingSection>
				</Conditional>
				<Conditional if={subtext}>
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
									recommendedDuration={recommendedDuration}
									poiName={poiName}
									lang={lang}
								/>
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

				<Conditional if={!useOldDesign}>
					<SectionContainer className={'product-cards'}>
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
			</CollectionWrapper>
			<LazyComponent>
				<DownloadAppSection isMid={true} />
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
