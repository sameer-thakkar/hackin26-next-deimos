// @ts-nocheck
/* Node Dependencies */
import React, { useEffect } from 'react';
import styled from 'styled-components';
import { connect, useDispatch } from 'react-redux';
import { getFontDetailsByLabel } from '@headout/aer';
import dynamic from 'next/dynamic';

/* Components/Containers */
import ProductCardGrid from 'Components/common/productCardGrid';
import TopAttractionSection from 'Components/mobile/topAttractionSection';
import LH1 from 'Components/common/localizedTags/localizedHeading1';
import LH2 from 'Components/common/localizedTags/localizedHeading2';
import Conditional from 'Components/common/conditional';
import ProductCardGridMobile from 'Components/mobile/productCardGrid';
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import ThingsToDoSection from 'Components/common/thingsToDoSection';
import ReadMoreBox from 'Components/common/readMoreBox';
import BreadCrumb from 'Components/common/breadCrumb';
import ProductCard from 'Components/common/productCardComponent';
import SectionsTabCarousel from 'Components/mobile/sectionsTabCarousel';
import DownloadSection from 'Components/mobile/downloadSection';
import WhyHeadoutStrip from 'Components/mobile/whyHeadoutStrip';
import LSpan from 'Components/common/localizedTags/localizedSpan';
const BlogsSection = dynamic(() => import('Components/common/blogsSection'));
const DescriptiveProductCards = dynamic(
	() => import('Containers/mobile/descriptiveProductCards'),
);
const HorizontalCityCardList = dynamic(
	() => import('Components/mobile/horizontalCityCardList'),
);
const MembershipBanner = dynamic(
	() =>
		import(
			/* webpackChunkName: 'MembershipBanner' */ 'Containers/common/membershipBanner'
		),
);

/* Assets */
import { StarSvg } from 'Assets/svg/feedPage';

/* Utilities */
import { getProductListDetails } from 'Utils/categoryUtils';
import {
	getBreadcrumbsForCollectionPage,
	mapDispatchToProps,
	mapStateToProps,
	shouldShowCollectionRating,
} from 'Utils/collectionsUtils';
import { getCity, shouldShowMembershipBanner } from 'Utils/cityUtils';
import HelmetUtilities from 'Utils/helmetUtils';
import { storeLastVisitedCollection } from 'Utils/analytics';
import { isBlogSupportedLang, truncateNumber } from 'Utils/gen';

/* Redux Store */
import { changeCity } from 'Actions/city';

/* Constants */
import {
	BROADWAY_COLLECTION_ID,
	COLLECTION_PAGE_SECTIONS,
	LTD_COLLECTION_ID,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

/* Typography */
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';
import WanderfestBanner from 'Components/common/wanderfestBanner';

const LongFormContent = dynamic(
	() => import('Components/common/longFormContent'),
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
`;

const PinnedSection = styled.div`
	margin-top: 2.4em;
	padding: 2.4em;
	background-color: ${colors.GREY['F8']};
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
		margin-top: 1.2rem;

		.rating-star {
			margin-top: 0.1rem;
		}

		.average-rating {
			color: ${colors.CANDY_PINK};
			margin: 0 0.4rem 0 0.2rem;
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
		}

		.ratings-count {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
		}
	}

	.collection-desc-container {
		position: relative;
		z-index: 10;
	}

	.collection-desc {
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)};
	}

	.core-read-more-container {
		padding-bottom: 0;
		margin-top: 1.6rem;
	}

	.core-read-more-text {
		transform: translateY(0) !important;
		text-align: start !important;
		background: ${colors.WHITE};
	}

	.expanded-read-more-text-content {
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)};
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
		margin-bottom: 4.8em;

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

const StyledWFBannerContainer = styled.div`
	width: 100%;
	margin: 3.2rem auto 0.8rem;
	padding: 0 2.4rem;
`;

const CollectionsPage = ({
	collectionsInfo,
	lang,
	prismicLongFormContent,
	citiesMap,
	helmetFunctions,
	location,
	paginationParams,
	onFetchCollectionsInfoById,
	productListInfo,
	pageType,
	blogPosts,
	onFetchBlogPosts,
	nearByCityCodes,
}) => {
	const [pageSortingParams, setPageSortingParams] =
		React.useState(paginationParams);
	const {
		id,
		displayName: collectionDisplayName,
		collectionSectionProductMap,
		cityCode,
		subtext,
		ratingsInfo,
	} = collectionsInfo;
	const city = getCity(citiesMap, cityCode);
	const { displayName } = city;
	const dispatch = useDispatch();
	const { slices, lfcSuffixOverride, wrapInFAQSchema } =
		prismicLongFormContent || {};
	const pinnedCardsInfo =
		collectionSectionProductMap[COLLECTION_PAGE_SECTIONS.PINNED_CARDS];
	const { tourGroupIds: pinnedCardsId } = pinnedCardsInfo;
	const carousalSections =
		collectionSectionProductMap[COLLECTION_PAGE_SECTIONS.CAROUSAL];
	const genericSection =
		collectionSectionProductMap[COLLECTION_PAGE_SECTIONS.COLLECTION];
	const comparisonTableInfo =
		collectionSectionProductMap[COLLECTION_PAGE_SECTIONS.HEADOUT_PICKS];
	const { tourGroupIds: picksInfoIds } = comparisonTableInfo;
	const { isLoading, nextPageUrl, productIds, nextOffset, totalItems } =
		getProductListDetails(productListInfo, pageSortingParams);
	const hasPinnedCards = pinnedCardsId && pinnedCardsId.length === 1;
	const {
		averageRating,
		ratingsCount,
	}: { averageRating: number; ratingsCount: number } = ratingsInfo;

	useEffect(() => {
		dispatch(changeCity({ cityCode }));
		storeLastVisitedCollection(collectionsInfo);
	}, []);

	const { linkTexts, linkHrefs, linkUrls } = getBreadcrumbsForCollectionPage({
		collection: collectionsInfo,
		city,
		lang,
	});
	const shouldShowBlogsSection =
		id === BROADWAY_COLLECTION_ID || id === LTD_COLLECTION_ID
			? blogPosts.length >= 3
			: blogPosts.length >= 1;

	const ignoreWanderFestBannerIds = [4077, 4084, 2301, 293, 3869, 388, 4143]
	const showWanderFestBanner =
				(cityCode === 'DUBAI' || cityCode === 'ABU_DHABI') && !(ignoreWanderFestBannerIds.includes(id));


	const showMembershipBanner = shouldShowMembershipBanner({ cityCode });

	useEffect(() => {
		onFetchBlogPosts({ id });
	}, [id, onFetchBlogPosts]);

	const getCollectionRating = () => (
		<p className={'collection-ratings'}>
			<StarSvg className={'rating-star'} />
			<LSpan className={'average-rating'}>
				{averageRating.toPrecision(2)}
			</LSpan>
			<LSpan className={'ratings-count'}>
				({truncateNumber(ratingsCount)} {strings.RATINGS.plural})
			</LSpan>
		</p>
	);

	return (
		<CollectionWrapper>
			<HelmetUtilities {...helmetFunctions} />
			<BreadCrumbContainer>
				<BreadCrumb
					linkTexts={linkTexts}
					linkUrls={linkUrls}
					linkHrefs={linkHrefs}
				/>
			</BreadCrumbContainer>
			<HeadingSection>
				<LH1 className={'collection-name'}>{collectionDisplayName}</LH1>
				<Conditional if={shouldShowCollectionRating(ratingsInfo)}>
					{getCollectionRating()}
				</Conditional>
				<Conditional if={subtext}>
					<ReadMoreBox height={68} readMoreHeight={48}>
						<LH2 className={'collection-desc'}>{subtext}</LH2>
					</ReadMoreBox>
				</Conditional>
			</HeadingSection>
			<Conditional if={showWanderFestBanner}>
				<StyledWFBannerContainer>
					<WanderfestBanner isMobile />
				</StyledWFBannerContainer>
			</Conditional>
			<Conditional if={hasPinnedCards}>
				<PinnedSection>
					<FeedSectionHeader
						title={strings.CTP_CFP_BESTSELLERS.title}
						headingType={'h2'}
						newDesignSystem
					/>
					<SpaceBlock className={'pinned-cards'} />
					<ProductCard
						id={pinnedCardsId[0]}
						key={pinnedCardsId[0]}
						fullWidthCards
						renderImageInServer
						isMobile
						isPinnedCard
						priority
					/>
				</PinnedSection>
			</Conditional>
			<CarouselSectionContainer>
				<Conditional
					if={!showMembershipBanner && carousalSections?.length >= 4}
				>
					<SectionsTabCarousel
						isOnCollectionsPage
						carousalSections={carousalSections}
					/>
				</Conditional>
				{carousalSections.map((section, index) => {
					const { title, tourGroupIds, type } = section;
					if (tourGroupIds && tourGroupIds.length > 0) {
						return (
							<>
								<Conditional
									if={
										index === 2 &&
										carousalSections?.length > 2 &&
										showMembershipBanner
									}
								>
									<MembershipBanner
										isOnCollectionPage
										isMobile
									/>
								</Conditional>
								<div
									key={`${type}_${title.replace(/ /g, '_')}`}
									id={`${type}_${title.replace(/ /g, '_')}`}
									className={'carousel-sections'}
								>
									<FeedSectionHeader
										title={title}
										headingType={'h2'}
										newDesignSystem
									/>
									<ProductCardGridMobile
										productIds={tourGroupIds}
										showCityName={false}
										renderImagesInServer={false}
									/>
								</div>
							</>
						);
					}
					return null;
				})}
			</CarouselSectionContainer>
			<Conditional if={productIds.length}>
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
						productIds={productIds}
						pageSortingParams={pageSortingParams}
						nextOffset={nextOffset}
						isLoading={isLoading}
						nextPageUrl={nextPageUrl}
						showCityName={false}
						cityCode={cityCode}
						showShowMore={!!nextOffset}
						showMoreClickCallback={onFetchCollectionsInfoById}
						setPageSortingParams={setPageSortingParams}
						totalItems={totalItems}
						isMobile
						eagerLoadFirstImage={!hasPinnedCards}
					/>
				</ExploreSectionContainer>
			</Conditional>
			<Conditional
				if={
					picksInfoIds?.length >= 1 &&
					picksInfoIds?.length <= 3 &&
					!productIds.length &&
					!carousalSections.length
				}
			>
				<Conditional
					if={
						(carousalSections.length >= 1 &&
							productIds.length >= 1) ||
						isLoading
					}
				>
					<StyledDivider />
				</Conditional>
				<ExploreSectionContainer>
					<FeedSectionHeader
						title={strings.CTP_CFP_HEADOUT_PICKS.title}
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
						/>
					))}
				</ExploreSectionContainer>
			</Conditional>
			<Conditional
				if={
					(!carousalSections || carousalSections.length <= 2) &&
					showMembershipBanner
				}
			>
				<MembershipBanner
					isOnCollectionPage
					isNotInBetweenCarouselSections
					isMobile
				/>
			</Conditional>
			<TopAttractionSection
				cityName={displayName}
				lang={lang}
				cityCode={cityCode}
				currentCollectionId={id}
			/>
			<Conditional
				if={shouldShowBlogsSection && isBlogSupportedLang(lang)}
			>
				<BlogsSection
					posts={blogPosts}
					pageType={pageType}
					collectionId={id}
				/>
			</Conditional>
			<ThingsToDoSection
				cityDisplayName={displayName}
				cityCode={cityCode}
				lang={lang}
			/>
			<Conditional if={slices}>
				<LongFormContent
					slices={slices}
					lfcSuffixOverride={lfcSuffixOverride}
					entityDisplayName={collectionDisplayName}
					wrapInFAQSchema={wrapInFAQSchema}
				/>
			</Conditional>
			<Conditional if={nearByCityCodes?.length}>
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
			</Conditional>
			<DownloadSection />
			<WhyHeadoutStrip className='is-collections-page' />
		</CollectionWrapper>
	);
};

export default connect(mapStateToProps, mapDispatchToProps)(CollectionsPage);
