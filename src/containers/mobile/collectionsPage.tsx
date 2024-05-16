// @ts-nocheck
import React, { useEffect, useState } from 'react';
import { connect, useSelector } from 'react-redux';
import dynamic from 'next/dynamic';
import styled, { css } from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import BreadCrumb from 'Components/common/breadCrumb';
import Conditional from 'Components/common/conditional';
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import LazyComponent from 'Components/common/lazyComponent';
import LH1 from 'Components/common/localizedTags/localizedHeading1';
import LH2 from 'Components/common/localizedTags/localizedHeading2';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import { StarSvg } from 'Assets/svg/feedPage';

import {
	sendVariableToDataLayer,
	storeLastVisitedCollection,
} from 'Utils/analytics';
import { getProductListDetails } from 'Utils/categoryUtils';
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
} from 'Utils/gen';
import HelmetUtilities from 'Utils/helmetUtils';
import { getCurrentCity, getProductCard } from 'Utils/stateUtils';

import type { Videos } from 'ReduxTypes/collection';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	BROADWAY_COLLECTION_ID,
	COLLECTION_PAGE_SECTIONS,
	LTD_COLLECTION_ID,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const ReadMoreBox = dynamic(() => import('Components/common/readMoreBox'));
const ProductCard = dynamic(
	() => import('Components/common/productCardComponent'),
);
const SectionsTabCarousel = dynamic(
	() => import('Components/mobile/sectionsTabCarousel'),
);
const RevampedProductCardGrid = dynamic(
	() => import('Components/mobile/revampedProductCardGrid'),
);
const ProductCardGrid = dynamic(
	() => import('Components/common/productCardGrid'),
);
const BlogsSection = dynamic(() => import('Components/common/blogsSection'));
const DescriptiveProductCards = dynamic(
	() => import('Containers/mobile/descriptiveProductCards'),
);
const HorizontalCityCardList = dynamic(
	() => import('Components/mobile/horizontalCityCardList'),
);
const LongFormContent = dynamic(
	() => import('Components/common/longFormContent'),
);
const OperatingHourTag = dynamic(
	() => import('Components/common/operatingHourTag'),
);
const ReviewSection = dynamic(() => import('Components/common/reviewSection'));
const ThingsToDoSection = dynamic(
	() => import('Components/common/thingsToDoSection'),
);
const DownloadSection = dynamic(
	() => import('Components/mobile/downloadSection'),
);
const TopAttractionSection = dynamic(
	() => import('Components/mobile/topAttractionSection'),
);
const WhyHeadoutStrip = dynamic(
	() => import('Components/mobile/whyHeadoutStrip'),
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
	() => import('Containers/common/aboutPoiSection/funFacts'),
);

/* Styled Components */
const CollectionWrapper = styled.div`
	display: flex;
	flex: 1;
	flex-direction: column;
	justify-content: flex-start;

	.mobile-grid-wrapper {
		flex-direction: column;
		padding: 0 1.6rem 1.6rem 0;
		overflow-x: hidden;
	}

	.mobile-list-wrapper {
		margin: 0;
	}

	.feed-section-header-title {
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	}

	.blogs-carousel-container {
		margin-bottom: -4.8rem;
	}
`;

const ExploreSectionContainer = styled.div`
	margin: 0 2.4em;
	display: flex;
	flex-direction: column;

	&.explore-collections {
		margin: 3.2em 2.4em 0 2.4em;
	}
	&.about-poi {
		margin-block-start: 4.8rem;
		margin-block-end: 2.4rem;
		.feed-section-header-title {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
			@media (min-width: 768px) {
				${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};
			}
		}
	}
	&.why-visit,
	&.highlights {
		margin-block-start: 2.4rem;
		margin-block-end: 1.4rem;
		margin-inline: 0;
	}

	.product-list-wrapper .product-grid-wrapper {
		padding: 0;
	}
`;

const PinnedSection = styled.div<{
	highlightedCard?: boolean;
}>`
	padding: 3.2rem 2.4rem 2.4rem;
	${({ highlightedCard }) =>
		highlightedCard &&
		css`
			padding: 2rem 1.1rem 1rem;
		`};

	position: relative;
	${({ highlightedCard }) =>
		!highlightedCard &&
		css`
			&::after {
				position: absolute;
				left: 2.4rem;
				right: 2.4rem;
				bottom: -1rem;
				content: '';
				display: block;
				border-bottom: 1px solid ${COLORS.GRAY.G6};
				height: 0;
			}
		`};
`;

const HeadingSection = styled.div`
	margin-top: 3.2em;
	padding: 0 2.4em;

	.collection-name {
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};
	}

	.collection-ratings {
		display: flex;
		align-items: center;
		margin-bottom: 0.6rem;

		.rating-star {
			margin-top: 0.1rem;
		}

		.average-rating {
			color: ${COLORS.TEXT.HEADOUT_CANDY_1};
			margin: 0 0.4rem 0 0.2rem;
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
		}

		.ratings-count {
			color: ${colors.GREY_DS.G3};
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
		}
	}

	.collection-desc-container {
		position: relative;
		z-index: 10;
	}

	.collection-desc {
		color: ${colors.GREY_DS.G3};
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
	}

	.core-read-more-container {
		padding-bottom: 0;
		margin-top: 1.2rem;
		overflow: hidden;
		position: relative;

		.core-read-more-box {
			overflow: hidden;
		}

		.core-read-more-text:before {
			background: hsla(0, 0%, 100%, 0);
			background: linear-gradient(180deg, hsla(0, 0%, 100%, 0), #fff);
			content: '';
			height: 60px;
			pointer-events: none;
			position: absolute;
			transform: translateY(-100%);
			width: 100%;
			z-index: -1;
			left: 0;
		}
	}

	.core-read-more-text {
		transform: translateY(0) !important;
		text-align: start !important;
		background: ${colors.WHITE};
		cursor: pointer;
		height: 20px;
		line-height: 20px;
		position: absolute;
		width: 100%;
	}

	.expanded-read-more-text-content {
		color: ${colors.GREY_DS.G2};
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
	}

	.operating-hour-tag-wrapper {
		margin-top: 2rem;
	}
`;

const CarouselSectionContainer = styled.div`
	display: flex;
	flex-direction: column;
	width: 100%;
	margin-top: 3.2em;

	.carousel-sections {
		display: flex;
		flex-direction: column;

		.core-section-text-container {
			margin: 0 0 2.4em 2.4em;
		}
	}

	.product-list-wrapper {
		width: 100%;
	}
`;

const SpaceBlock = styled.div`
	width: 100%;
	height: 2.4em;

	&.pinned-cards {
		height: 1.6em;
	}
`;

const StyledDivider = styled.div`
	margin: 0 auto 4.8rem;
	width: calc(100% - 4.8rem);
	border-top: 1px solid ${colors.GREY_DS.G6};
`;

const BreadCrumbContainer = styled.div`
	margin: 0.8rem 0 0;

	.bread-crumb-wrapper {
		padding: 0 2.4rem;
	}
`;

const FeedSectionContainer = styled.div`
	margin: 0 0 4.8rem;
	position: relative;

	.core-section-header {
		margin: 0 2.4rem 2.4rem;
	}

	> .view-all .nearby-cities-see-all {
		top: 0.4rem;
	}
`;

export type CollectionVideo = {
	url: string;
	fallbackImage: { url: string; altText: string };
};

const CollectionsPage = ({
	collectionsInfo,
	collectionBasicInfo,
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
	const [pageSortingParams, setPageSortingParams] =
		useState(paginationParams);

	const {
		id,
		displayName: collectionDisplayName,
		collectionSectionProductMap,
		cityCode,
		subtext,
		ratingsInfo,
		heroImageUrl,
		videos,
	}: { videos: Videos } = collectionsInfo;

	const {
		operatingSchedules,
		name: poiName,
		content,
		recommendedDuration,
	} = poiInfo ?? {};
	const { attractionAndMustSeeFeatures, topReasonsToVisits } =
		content?.data ?? {};
	const { personaAffinityTags } = collectionBasicInfo;
	const { quickInfo, aboutPoiDescription, funFacts } =
		getAboutSectionPoiInfo(poiInfo);

	const city = useSelector(state => getCurrentCity(state));
	const { displayName, cityCode: currentCityCode } = city;
	const { slices, lfcSuffixOverride, wrapInFAQSchema } =
		prismicLongFormContent || {};
	const pinnedCardsInfo =
		collectionSectionProductMap[COLLECTION_PAGE_SECTIONS.PINNED_CARDS];
	let { tourGroupIds: pinnedCardsId, title: pinnedCardSectionTitle } =
		pinnedCardsInfo;
	const genericSection =
		collectionSectionProductMap[COLLECTION_PAGE_SECTIONS.COLLECTION];
	const comparisonTableInfo =
		collectionSectionProductMap[COLLECTION_PAGE_SECTIONS.HEADOUT_PICKS];
	const { tourGroupIds: picksInfoIds, title: headoutPicksSectionTitle } =
		comparisonTableInfo;
	const { isLoading, nextPageUrl, productIds, totalItems } =
		getProductListDetails(productListInfo, pageSortingParams);

	useEffect(() => {
		storeLastVisitedCollection(collectionsInfo);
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
					({truncateNumber(ratingsCount).toLowerCase()}{' '}
					{strings.RATINGS.plural})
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
			value: !!(pinnedCardsId?.length && pinnedCardsId.length === 1),
		});
		sendVariableToDataLayer({
			name: ANALYTICS_PROPERTIES.IS_VIDEO_PRESENT,
			value: !!videos?.length,
		});
	}, []);

	let filteredProductIdList = [...productIds];

	let carouselSections =
		collectionSectionProductMap[COLLECTION_PAGE_SECTIONS.CAROUSEL];
	const hasCarouselSections = !!carouselSections.length;

	let highlightTGID;
	const { product_id, utm_source, utm_medium } = query;
	if (isValidTTDParams(product_id, utm_source, utm_medium)) {
		highlightTGID = Number(product_id);
	}
	const hasValidHighlightedTGID = useSelector(
		state => !!getProductCard(state, highlightTGID),
	);

	if (hasValidHighlightedTGID) {
		if (!hasCarouselSections) {
			filteredProductIdList = productIds.filter(
				id => id !== highlightTGID,
			);
			if (pinnedCardsId[0] && highlightTGID !== pinnedCardsId[0])
				filteredProductIdList.unshift(pinnedCardsId[0]);
			filteredProductIdList = filteredProductIdList.slice(0, 8);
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
		pinnedCardsId = [highlightTGID];
		pinnedCardSectionTitle = '';
	}

	const hasPinnedCards = !!pinnedCardsId?.length;

	return (
		<CollectionWrapper>
			<HelmetUtilities {...helmetFunctions} />
			<BreadCrumbContainer>
				<BreadCrumb
					linkTexts={linkTexts}
					linkUrls={linkUrls}
					isMobile
				/>
			</BreadCrumbContainer>
			<HeadingSection>
				{getCollectionRating()}
				<LH1 className={'collection-name'}>{collectionDisplayName}</LH1>
				<Conditional if={subtext}>
					<ReadMoreBox height={68} readMoreHeight={48}>
						<LH2 className={'collection-desc'}>{subtext}</LH2>
					</ReadMoreBox>
				</Conditional>
				<Conditional
					if={operatingSchedules?.length || recommendedDuration}
				>
					<div className='operating-hour-tag-wrapper'>
						<OperatingHourTag
							operatingSchedules={operatingSchedules}
							poiName={poiName}
							lang={lang}
							recommendedDuration={recommendedDuration}
						/>
					</div>
				</Conditional>
			</HeadingSection>
			<Conditional if={hasPinnedCards}>
				<PinnedSection highlightedCard={hasValidHighlightedTGID}>
					<Conditional if={pinnedCardSectionTitle}>
						<FeedSectionHeader
							title={pinnedCardSectionTitle}
							headingType={'h2'}
							newDesignSystem
						/>
					</Conditional>
					<SpaceBlock className={'pinned-cards'} />
					<ProductCard
						id={pinnedCardsId[0]}
						key={pinnedCardsId[0]}
						video={
							!hasValidHighlightedTGID
								? collectionVideoInfo
								: undefined
						}
						parentIdentifier={createSanitisedIdentifer(
							pinnedCardSectionTitle,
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
			<Conditional if={hasCarouselSections}>
				<CarouselSectionContainer>
					<Conditional if={carouselSections?.length >= 4}>
						<SectionsTabCarousel
							isOnCollectionsPage
							carouselSections={carouselSections}
							onOverrideLazyload={onOverrideLazyload}
						/>
					</Conditional>
					{carouselSections.map((section, index) => {
						const { title, tourGroupIds, type } = section;
						if (tourGroupIds && tourGroupIds.length > 0) {
							const elementId = `${type}_${title.replace(
								/ /g,
								'_',
							)}`;
							const shouldRenderWithPriority =
								!hasPinnedCards && index === 0;
							return (
								<LazyComponent
									key={elementId}
									target={
										shouldRenderWithPriority
											? 'NONE'
											: 'USER'
									}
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
			<Conditional if={genericSection.tourGroupIds.length}>
				<LazyComponent
					target={
						!hasPinnedCards && !hasCarouselSections
							? 'NONE'
							: 'USER'
					}
				>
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
							eagerLoadFirstImage={!hasPinnedCards}
							parentIdentifier={createSanitisedIdentifer(
								`${genericSection.title}-${id}`,
							)}
						/>
					</ExploreSectionContainer>
				</LazyComponent>
			</Conditional>
			<Conditional
				if={
					picksInfoIds?.length >= 1 &&
					picksInfoIds?.length <= 3 &&
					!productIds.length &&
					!carouselSections.length
				}
			>
				<Conditional
					if={
						(carouselSections.length >= 1 &&
							productIds.length >= 1) ||
						isLoading
					}
				>
					<StyledDivider />
				</Conditional>
				<LazyComponent>
					<ExploreSectionContainer>
						<FeedSectionHeader
							title={headoutPicksSectionTitle}
							headingType={'h2'}
							newDesignSystem
						/>
						<SpaceBlock />
						{picksInfoIds.map(id => (
							<DescriptiveProductCards
								id={id}
								key={id}
								fullWidthCards
								lang={lang}
								comparisonTableInfo={comparisonTableInfo}
								parentIdentifier={createSanitisedIdentifer(
									`${headoutPicksSectionTitle}-${id}`,
								)}
							/>
						))}
					</ExploreSectionContainer>
				</LazyComponent>
			</Conditional>
			<LazyComponent>
				<TopAttractionSection
					cityName={displayName}
					lang={lang}
					cityCode={currentCityCode}
					currentCollectionId={id}
					attractionsCountLimit={15}
				/>
			</LazyComponent>
			<Conditional if={aboutPoiDescription}>
				<LazyComponent>
					<ExploreSectionContainer className='about-poi'>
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
					</ExploreSectionContainer>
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
			<Conditional if={funFacts}>
				<LazyComponent>
					<FunFactsSection funFacts={funFacts} />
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
					cityDisplayName={displayName}
					cityCode={currentCityCode}
					lang={lang}
					isOnCollectionPage
					isMobile
				/>
			</LazyComponent>
			<LazyComponent>
				<ReviewSection
					collection={id}
					city={cityCode !== currentCityCode ? currentCityCode : null}
				/>
			</LazyComponent>
			<Conditional if={slices}>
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
						/>
					</FeedSectionContainer>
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
