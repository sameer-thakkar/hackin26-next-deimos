// @ts-nocheck
/* Node Dependencies */
import React from 'react';
import styled from 'styled-components';
import { connect, useDispatch } from 'react-redux';
import { getFontDetailsByLabel } from '@headout/aer';
import classNames from 'classnames';
import Head from 'next/head';
import dynamic from 'next/dynamic';
import { useAmp } from 'next/amp';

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
import ProductCardGrid from 'Components/common/productCardGrid';
import TopAttractionSection from 'Components/desktop/topAttractionSection';
import ThingsToDoSection from 'Components/desktop/thingsToDoSection';
import SectionsTabCarousel from 'Components/desktop/sectionsTabCarousel';
const LongFormContent = dynamic(() =>
	import('Components/common/longFormContent'),
);
import DownloadAppSection from 'Components/desktop/downloadAppSection';
import Image from 'Components/common/image';

/* Utilities */
import { mapDispatchToProps, mapStateToProps } from 'Utils/collectionsUtils';
import {
	getCity,
	getCityUrlAsPath,
	getCityUrlHref,
	getGlobalPageUrlAsPath,
	getGlobalPageUrlHref,
} from 'Utils/cityUtils';
import { getProductListDetails } from 'Utils/categoryUtils';
import HelmetUtilities from 'Utils/helmetUtils';
import { storeLastVisitedCollection } from 'Utils/analytics';
import { getPaginatedPageAmpUrl } from 'Utils/metaTagUtils';
import { getImgixUrl } from 'Utils/imageUtils';

/* Redux Store */
import { changeCity } from 'Actions/city';

/* Constants */
import {
	COLLECTION_PAGE_SECTIONS,
	COOKIE,
	NEXT_NEW_PRODUCTS_PAGINATION,
	QUERY_PARAM,
	UserProfileTypes,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

/* Typography */
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

/* Styled Components */
const CollectionWrapper = styled.div`
	display: flex;
	flex: 1;
	flex-direction: column;
	justify-content: flex-start;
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
`;

const HeadingSection = styled.div`
	display: grid;
	grid-template-areas: 'heading collection-image' 'subheading collection-image';
	width: 100%;
	max-width: 120em;
	min-width: 100em;
	margin: 4.8em auto 0 auto;
	grid-row-gap: 1.6em;

	.collection-name {
		grid-area: heading;
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.DISPLAY_SMALL)};
		justify-self: start;
		align-self: end;
	}
	.collection-desc {
		justify-self: start;
		align-self: start;
		grid-area: subheading;
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)};
		margin-right: 24px;
	}
	.collection-image {
		justify-self: end;
		border-radius: 0.4em;
		grid-area: collection-image;
	}
`;

const BreadCrumbContainer = styled.div`
	width: 100%;
	max-width: 120em;
	min-width: 100em;
	margin: 7.2em auto;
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
	&.section-spacer {
		margin: 6.4em auto 0 auto;
	}
	&.pinned-cards {
		margin: 4.8em auto 0 auto;
	}
	&.carousel-sections {
		margin: 0 auto 4.8em auto;
	}
`;

const SpaceBlock = styled.div`
	width: 100%;
	height: 1.6em;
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

const CollectionsPage = ({
	collectionsInfo,
	lang,
	location,
	prismicLongFormContent,
	citiesMap,
	paginationParams,
	onFetchCollectionsInfoById,
	productListInfo,
	helmetFunctions,
	onMountDispatch,
	cookies,
	isFetching,
}) => {
	const [pageSortingParams, setPageSortingParams] = React.useState(
		paginationParams,
	);
	const isAmp = useAmp();
	const {
		id,
		displayName: collectionDisplayName,
		collectionSectionProductMap,
		cityCode,
		subtext,
		cardImageUrl,
	} = collectionsInfo;
	const city = getCity(citiesMap, cityCode);
	const { displayName, urlSlugs } = city;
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
	const {
		isLoading,
		nextPageUrl,
		productIds,
		nextOffset,
		totalItems,
	} = getProductListDetails(productListInfo, pageSortingParams);
	const isDistributionPartner =
		cookies?.[COOKIE.USER_PROFILE_TYPE] ===
		UserProfileTypes.DISTRIBUTION_PARTNER;
	React.useEffect(() => {
		const query = location?.query;
		dispatch(changeCity({ cityCode }));

		onMountDispatch({ id, lang, query, isDistributionPartner });
		storeLastVisitedCollection(collectionsInfo);
	}, []);
	const SectionContainerClass = classNames({
		'section-spacer': totalItems || isLoading,
	});
	const inferredPageNo = React.useMemo(() => {
		try {
			const queryObject = new URLSearchParams(pageSortingParams);
			const pageNo =
				parseInt(queryObject.get(QUERY_PARAM.LIMIT)) /
				NEXT_NEW_PRODUCTS_PAGINATION;
			return pageNo ? pageNo : null;
		} catch (e) {
			return null;
		}
	}, [pageSortingParams]);

	if (isDistributionPartner && isFetching) {
		return <PageLoader />;
	}

	return (
		<>
			<Head>
				{!isAmp && (
					<link
						rel='amphtml'
						href={getPaginatedPageAmpUrl(location)}
					/>
				)}
			</Head>
			<CollectionWrapper>
				<HelmetUtilities
					{...helmetFunctions}
					pageSortingParams={pageSortingParams}
					pageNo={inferredPageNo}
				/>
				<Conditional if={!subtext}>
					<HeadingSection>
						<LH1 className={'collection-name'}>
							{collectionDisplayName}
						</LH1>
					</HeadingSection>
				</Conditional>
				<Conditional if={subtext}>
					<HeadingSection>
						<LH1 className={'collection-name'}>
							{collectionDisplayName}
						</LH1>
						<LSpan className={'collection-desc'}>{subtext}</LSpan>
						<Image
							alt={collectionDisplayName}
							className='collection-image'
							src={getImgixUrl({
								url: cardImageUrl,
								height: 302,
								width: 484,
							})}
							width={484}
							height={302}
							render={true}
						/>
					</HeadingSection>
				</Conditional>
				<Conditional if={pinnedCardsId && pinnedCardsId.length === 1}>
					<SectionContainer className={'pinned-cards'}>
						<FeedSectionHeader
							title={strings.CTP_CFP_BESTSELLERS.title}
							headingType={'h2'}
							newDesignSystem
						/>
						<PinnedCard id={pinnedCardsId[0]} />
					</SectionContainer>
				</Conditional>
				<SectionContainer className={'section-tab-wrapper'}>
					<Conditional
						if={carousalSections && carousalSections.length >= 4}
					>
						<SectionsTabCarousel
							sectionTabInfos={carousalSections}
						/>
					</Conditional>
					<Conditional
						if={carousalSections && carousalSections.length <= 4}
					>
						<BigSpaceBlock />
					</Conditional>
					{carousalSections.map(section => {
						const { title, tourGroupIds, type } = section;
						if (tourGroupIds && tourGroupIds.length > 0) {
							return (
								<SectionContainer
									id={`${type}_${title.replace(/ /g, '_')}`}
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
							);
						}
						return null;
					})}
				</SectionContainer>
				<SectionContainer className={SectionContainerClass}>
					<Conditional if={totalItems || isLoading}>
						<>
							<FeedSectionHeader
								title={strings.COLLECTIONS_PAGE.TOP_EXPERIENCES}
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
					/>
				</SectionContainer>
				<Conditional
					if={
						picksInfoIds &&
						picksInfoIds.length >= 1 &&
						picksInfoIds.length <= 3
					}
				>
					<Conditional if={productIds.length >= 1 || isLoading}>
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
				<TopAttractionSection
					cityName={displayName}
					lang={lang}
					cityCode={cityCode}
					currentCollectionId={id}
				/>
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
				<BreadCrumbContainer>
					<BreadCrumb
						linkTexts={[
							strings.BREADCRUMB_HOME,
							displayName,
							collectionDisplayName,
						]}
						linkUrls={[
							getGlobalPageUrlAsPath({ lang }),
							getCityUrlAsPath({ lang, urlSlugs }),
							'',
						]}
						linkHrefs={[
							getGlobalPageUrlHref({ lang }),
							getCityUrlHref({ lang, cityCode }),
							'',
						]}
					/>
				</BreadCrumbContainer>
			</CollectionWrapper>
			<DownloadAppSection isMid={true} />
		</>
	);
};

export default connect(
	mapStateToProps,
	mapDispatchToProps,
)(withCookies(CollectionsPage));
