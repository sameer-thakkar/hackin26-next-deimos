// @ts-nocheck
/* Node Dependencies */
import React, { useEffect } from 'react';
import styled from 'styled-components';
import { connect, useDispatch } from 'react-redux';
import { getFontDetailsByLabel } from '@headout/aer';
import dynamic from 'next/dynamic';

/* Components/Containers */
import BreadCrumb from 'Components/common/breadCrumb';
import PinnedCard from 'Containers/desktop/pinnedCard';
import ProductCardList from 'Components/common/productCardList';
import LH1 from 'Components/common/localizedTags/localizedHeading1';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import ComparisonTable from 'Containers/desktop/comparisonTable';
import Conditional from 'Components/common/conditional';
import PageLoader from 'Components/common/pageLoader';
import withCookies from 'HOC/withCookies';
import TopAttractionSection from 'Components/desktop/topAttractionSection';
import ThingsToDoSection from 'Components/common/thingsToDoSection';
import SectionsTabCarousel from 'Components/desktop/sectionsTabCarousel';
import ProductCardGrid from 'Components/common/productCardGrid';
import DownloadAppSection from 'Components/desktop/downloadAppSection';
import Image from 'Components/common/image';
const BlogsSection = dynamic(() => import('Components/common/blogsSection'));
const ViewAllLink = dynamic(() => import('Components/desktop/viewAllLink'));
const CityCardList = dynamic(() => import('Components/common/cityCardListV2'));
const MembershipBanner = dynamic(
	() =>
		import(
			/* webpackChunkName: 'MembershipBanner' */ 'Containers/common/membershipBanner'
		),
);

/* Assets */
import { StarSvg } from 'Assets/svg/feedPage';

/* Utilities */
import {
	getBreadcrumbsForCollectionPage,
	mapDispatchToProps,
	mapStateToProps,
	shouldShowCollectionRating,
} from 'Utils/collectionsUtils';
import {
	getCitiesHref,
	getCitiesUrl,
	getCity,
	shouldShowMembershipBanner,
} from 'Utils/cityUtils';
import { getProductListDetails } from 'Utils/categoryUtils';
import HelmetUtilities from 'Utils/helmetUtils';
import { storeLastVisitedCollection } from 'Utils/analytics';
import { isBlogSupportedLang, truncateNumber } from 'Utils/gen';

/* Redux Store */
import { changeCity } from 'Actions/city';

/* Constants */
import {
	BROADWAY_COLLECTION_ID,
	COLLECTION_PAGE_SECTIONS,
	COOKIE,
	LTD_COLLECTION_ID,
	UserProfileTypes,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

/* Typography */
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';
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
	margin-bottom: 7.2rem;

	.feed-section-header-title {
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};
	}

	.dummy-box {
		min-width: 100em;
		max-width: 120em;
		height: 200px;
		width: 120em;
		margin: 1px auto;
		background: #0f9c5e;
		display: flex;
		justify-content: center;
		align-items: center;
		font-size: 10px;
	}

	@media (min-width: 768px) {
		.blogs-section-container {
			margin: 7.2rem 0;
		}
	}
`;

const SpaceBlock = styled.div`
	width: 100%;
	height: 1.6em;
`;

const HeadingSection = styled.div`
	display: grid;
	grid-template-areas: 'heading collection-image' 'ratings collection-image' 'subheading collection-image';
	grid-template-rows: 1fr auto 1fr;
	width: 100%;
	max-width: 120rem;
	min-width: 100rem;
	margin: 2.4rem auto 0 auto;

	.collection-name {
		grid-area: heading;
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.DISPLAY_SMALL)};
		justify-self: start;
		align-self: end;
	}

	.collection-ratings {
		grid-area: ratings;
		display: flex;
		align-items: center;
		column-gap: 0.4rem;
		margin: 1.2rem 0;

		.average-rating {
			color: ${colors.CANDY_PINK};
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE_HEAVY)};
		}

		.ratings-count {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE)};
		}
	}

	.collection-desc {
		grid-area: subheading;
		justify-self: start;
		align-self: start;
		color: ${colors.GREY_DS.G2};
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)};
		margin: 1.2rem 2.4rem 0 0;
	}
`;

const ImageWrapper = styled.div`
	grid-area: collection-image;
	justify-self: end;
	display: flex;
	img {
		border-radius: 0.4em;
	}
`;

const BreadCrumbContainer = styled.div`
	width: 100%;
	max-width: 120em;
	min-width: 100em;
	margin: 3.2rem auto 0;
`;

const SectionContainer = styled.div`
	max-width: 120em;
	min-width: 100em;
	display: flex;
	margin: 0 auto;
	flex-direction: column;
	width: 100%;

	&.headout-picks {
		margin: 7.2em auto 0 auto;
	}

	&.section-top-spacer {
		margin: 1.6rem auto 0;
	}

	&.pinned-cards {
		margin: 4.8em auto 0 auto;
	}

	&.carousel-sections {
		margin: 0 auto 4.8em auto;
	}

	&.blogs-section {
		margin: 0 auto -7.2rem;
	}

	&.nearby-cities-section {
		margin: 7.2rem auto 0;

		.cities-list-v2-scroll-wrapper {
			margin-bottom: 0;
		}
	}
`;

const BigSpaceBlock = styled.div`
	width: 100%;
	height: 4em;
`;

const StyledDivider = styled.div`
	margin: 7.2rem auto;
	max-width: 120rem;
	width: 100%;
	border-top: 1px solid ${colors.GREY_DS.G6};
`;

const StyledWFBannerContainer = styled.div`
	width: 100%;
	margin: 4.8rem auto 0;
	max-width: 120rem;
`;

const CollectionsPage = ({
	collectionsInfo,
	lang,
	location,
	prismicLongFormContent,
	citiesMap,
	paginationParams,
	productListInfo,
	helmetFunctions,
	onFetchCollectionsInfoById,
	onMountDispatch,
	cookies,
	isFetching,
	blogPosts,
	pageType,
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
		heroImageUrl,
		ratingsInfo,
	} = collectionsInfo;
	const city = getCity(citiesMap, cityCode);
	const { displayName } = city;
	const { slices, lfcSuffixOverride, wrapInFAQSchema } =
		prismicLongFormContent || {};
	const dispatch = useDispatch();
	const comparisonTableInfo =
		collectionSectionProductMap[COLLECTION_PAGE_SECTIONS.HEADOUT_PICKS];
	const { tourGroupIds: picksInfoIds } = comparisonTableInfo;
	const pinnedCardsInfo =
		collectionSectionProductMap[COLLECTION_PAGE_SECTIONS.PINNED_CARDS];
	const { tourGroupIds: pinnedCardsId } = pinnedCardsInfo;
	const carousalSections =
		collectionSectionProductMap[COLLECTION_PAGE_SECTIONS.CAROUSAL];
	const genericSection =
		collectionSectionProductMap[COLLECTION_PAGE_SECTIONS.COLLECTION];
	const { isLoading, nextPageUrl, productIds, nextOffset, totalItems } =
		getProductListDetails(productListInfo, pageSortingParams);
	const isDistributionPartner =
		cookies?.[COOKIE.USER_PROFILE_TYPE] ===
		UserProfileTypes.DISTRIBUTION_PARTNER;
	const {
		averageRating,
		ratingsCount,
	}: { averageRating: number; ratingsCount: number } = ratingsInfo;

	const showMembershipBanner = shouldShowMembershipBanner({ cityCode });

	useEffect(() => {
		const query = location?.query;
		dispatch(changeCity({ cityCode }));

		onMountDispatch({ id, lang, query, isDistributionPartner });
		storeLastVisitedCollection(collectionsInfo);
	}, []);

	useEffect(() => {
		onFetchBlogPosts({ id });
	}, [id, onFetchBlogPosts]);

	if (isDistributionPartner && isFetching) {
		return <PageLoader />;
	}

	const { linkTexts, linkHrefs, linkUrls } = getBreadcrumbsForCollectionPage({
		collection: collectionsInfo,
		city,
		lang,
	});
	const shouldShowBlogsSection =
		id === BROADWAY_COLLECTION_ID || id === LTD_COLLECTION_ID
			? blogPosts.length >= 3
			: blogPosts.length >= 1;
	const ignoreWanderFestBannerIds = [4077, 4084, 2301, 293, 3869, 388, 4143];
	const showWanderFestBanner =
		(cityCode === 'DUBAI' || cityCode === 'ABU_DHABI') &&
		!ignoreWanderFestBannerIds.includes(id);

	const getCollectionRating = () => (
		<Conditional if={shouldShowCollectionRating(ratingsInfo)}>
			<p className={'collection-ratings'}>
				<StarSvg width={16} height={16} />
				<LSpan className={'average-rating'}>
					{averageRating.toPrecision(2)}
				</LSpan>
				<LSpan className={'ratings-count'}>
					({truncateNumber(ratingsCount)} {strings.RATINGS.plural})
				</LSpan>
			</p>
		</Conditional>
	);

	return (
		<>
			<CollectionWrapper>
				<HelmetUtilities {...helmetFunctions} />
				<BreadCrumbContainer>
					<BreadCrumb
						linkTexts={linkTexts}
						linkUrls={linkUrls}
						linkHrefs={linkHrefs}
					/>
				</BreadCrumbContainer>
				<Conditional if={!subtext}>
					<HeadingSection>
						<LH1 className={'collection-name'}>
							{collectionDisplayName}
						</LH1>
						{getCollectionRating()}
					</HeadingSection>
				</Conditional>
				<Conditional if={subtext}>
					<HeadingSection>
						<LH1 className={'collection-name'}>
							{collectionDisplayName}
						</LH1>
						{getCollectionRating()}
						<LSpan className={'collection-desc'}>{subtext}</LSpan>
						<ImageWrapper>
							<Image
								alt={collectionDisplayName}
								src={heroImageUrl}
								layout={'intrinsic'}
								width={484}
								height={302}
								density={1}
								priority
							/>
						</ImageWrapper>
					</HeadingSection>
				</Conditional>
				<Conditional if={showWanderFestBanner}>
					<StyledWFBannerContainer>
						<WanderfestBanner />
					</StyledWFBannerContainer>
				</Conditional>
				<Conditional if={pinnedCardsId && pinnedCardsId.length === 1}>
					<SectionContainer className={'pinned-cards'}>
						<FeedSectionHeader
							title={strings.CTP_CFP_BESTSELLERS.title}
							headingType={'h2'}
							newDesignSystem
						/>
						<PinnedCard
							id={pinnedCardsId[0]}
							eagerLoadImage={!subtext}
						/>
					</SectionContainer>
				</Conditional>
				<SectionContainer
					className={
						pinnedCardsId.length === 0 ? 'section-top-spacer' : ''
					}
				>
					<Conditional
						if={
							!showMembershipBanner &&
							carousalSections?.length >= 4
						}
					>
						<SectionsTabCarousel
							isOnCollectionsPage
							sectionTabInfos={carousalSections}
						/>
					</Conditional>
					<Conditional
						if={
							showMembershipBanner ||
							(carousalSections?.length < 4 &&
								pinnedCardsId?.length === 1)
						}
					>
						<BigSpaceBlock />
					</Conditional>
					{carousalSections.map((section, index) => {
						const { title, tourGroupIds, type } = section;
						if (tourGroupIds && tourGroupIds.length > 0) {
							return (
								<>
									<Conditional
										if={
											index === 2 &&
											carousalSections.length > 2 &&
											showMembershipBanner
										}
									>
										<MembershipBanner isOnCollectionPage />
									</Conditional>
									<SectionContainer
										key={`${type}_${title.replace(
											/ /g,
											'_',
										)}`}
										id={`${type}_${title.replace(
											/ /g,
											'_',
										)}`}
										className={'carousel-sections'}
									>
										<FeedSectionHeader
											title={title}
											headingType={'h2'}
											newDesignSystem
										/>
										<ProductCardList
											productIds={tourGroupIds}
											showCityName={false}
											renderImagesInServer={false}
										/>
									</SectionContainer>
								</>
							);
						}

						return null;
					})}
				</SectionContainer>
				<Conditional if={totalItems}>
					<SectionContainer className='section-top-spacer'>
						<FeedSectionHeader
							title={
								genericSection.title ??
								strings.COLLECTIONS_PAGE.TOP_EXPERIENCES
							}
							headingType={'h2'}
							newDesignSystem
						/>
						<SpaceBlock />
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
						/>
					</SectionContainer>
				</Conditional>
				<Conditional
					if={picksInfoIds?.length >= 1 && picksInfoIds.length <= 3}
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
					<SectionContainer className={'headout-picks'}>
						<FeedSectionHeader
							title={strings.CTP_CFP_HEADOUT_PICKS.title}
							headingType={'h2'}
							newDesignSystem
						/>
						<ComparisonTable
							comparisonTableInfo={comparisonTableInfo}
							lang={lang}
						/>
					</SectionContainer>
				</Conditional>
				<Conditional
					if={
						showMembershipBanner &&
						(!carousalSections || carousalSections.length <= 2)
					}
				>
					<MembershipBanner
						isOnCollectionPage
						isNotInBetweenCarouselSections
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
					<SectionContainer className='blogs-section'>
						<BlogsSection
							posts={blogPosts}
							pageType={pageType}
							collectionId={id}
						/>
					</SectionContainer>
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
						shouldOpenFirstAccordionPanel
					/>
				</Conditional>
				<Conditional if={nearByCityCodes?.length}>
					<SectionContainer className='nearby-cities-section'>
						<FeedSectionHeader
							headingType={'h2'}
							title={strings.NEARBY_CITIES_TO_EXPLORE}
						>
							<ViewAllLink
								href={getCitiesHref(lang)}
								to={getCitiesUrl(lang)}
							/>
						</FeedSectionHeader>
						<CityCardList
							paramLang={lang}
							preCalculatedCityCodes={nearByCityCodes}
							isNearByCitiesSection
						/>
					</SectionContainer>
				</Conditional>
			</CollectionWrapper>
			<DownloadAppSection isMid={true} />
		</>
	);
};

export default connect(
	mapStateToProps,
	mapDispatchToProps,
)(withCookies(CollectionsPage));
