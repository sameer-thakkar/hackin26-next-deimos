// @ts-nocheck
/* Node Dependencies */
import React from 'react';
import styled from 'styled-components';
import { connect } from 'react-redux';
import classNames from 'classnames';
import { useDispatch } from 'react-redux';
import { getFontDetailsByLabel } from '@headout/aer';
import dynamic from 'next/dynamic';

/* Components/Containers */
import TopAttractionSection from 'Components/mobile/topAttractionSection';
import LH1 from 'Components/common/localizedTags/localizedHeading1';
import LH2 from 'Components/common/localizedTags/localizedHeading2';
import Conditional from 'Components/common/conditional';
import ProductCardGrid from 'Components/common/productCardGrid';
import ProductCardGridMobile from 'Components/mobile/productCardGrid';
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import ThingsToDoSection from 'Components/mobile/thingsToDoSection';
import ReadMoreBox from 'Components/common/readMoreBox';
const LongFormContent = dynamic(() =>
	import('Components/common/longFormContent'),
);
import BreadCrumb from 'Components/common/breadCrumb';
import ProductCard from 'Components/common/productCardComponent';
import SectionsTabCarousel from 'Components/mobile/sectionsTabCarousel';
import DownloadSection from 'Components/mobile/downloadSection';
import WhyHeadoutStrip from 'Components/mobile/whyHeadoutStrip';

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

/* Redux Store */
import { changeCity } from 'Actions/city';

/* Constants */
import {
	COLLECTION_PAGE_SECTIONS,
	NEXT_NEW_PRODUCTS_PAGINATION,
	QUERY_PARAM,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

/* Typography */
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';

/* Styled Components */
const CollectionWrapper = styled.div`
	display: flex;
	flex: 1;
	flex-direction: column;
	justify-content: flex-start;

	.mobile-grid-wrapper {
		flex-direction: column;
		padding: 0 1.6rem 1.6rem 0;
	}

	.mobile-list-wrapper {
		margin: 0;
	}

	.feed-section-header-title {
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	}

	&.is-amp {
		font-size: 10px;
		a {
			text-decoration: none;
		}
		.product-list-wrapper {
			margin-right: 1.6em;
		}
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
		margin-top: 1.4em;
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

const ExploreSectionContainer = styled.div`
	margin: 0 2.4em;
	display: flex;
	flex-direction: column;
	width: 100%;

	&.explore-collections {
		margin: 3.2em 2.4em 0 2.4em;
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

const BreadCrumbContainer = styled.div`
	width: 100%;
	margin: 1.2rem 2.4rem 3.2rem;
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
	isAmp,
}) => {
	const [pageSortingParams, setPageSortingParams] = React.useState(
		paginationParams,
	);
	const {
		id,
		displayName: collectionDisplayName,
		collectionSectionProductMap,
		cityCode,
		subtext,
	} = collectionsInfo;
	const city = getCity(citiesMap, cityCode);
	const { displayName, urlSlugs } = city;
	const dispatch = useDispatch();
	const { slices, lfcSuffixOverride, wrapInFAQSchema } =
		prismicLongFormContent || {};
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
	React.useEffect(() => {
		dispatch(changeCity({ cityCode }));
		storeLastVisitedCollection(collectionsInfo);
	}, []);
	const ampClassName = classNames({
		'is-amp': isAmp,
	});
	return (
		<CollectionWrapper className={ampClassName}>
			<HelmetUtilities
				{...helmetFunctions}
				pageSortingParams={pageSortingParams}
				pageNo={inferredPageNo}
			/>
			<HeadingSection>
				<LH1 className={'collection-name'}>{collectionDisplayName}</LH1>
				<Conditional if={subtext}>
					<ReadMoreBox height={68} readMoreHeight={48}>
						<LH2 className={'collection-desc'}>{subtext}</LH2>
					</ReadMoreBox>
				</Conditional>
			</HeadingSection>
			<Conditional if={pinnedCardsId && pinnedCardsId.length === 1}>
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
					/>
				</PinnedSection>
			</Conditional>
			<CarouselSectionContainer>
				<Conditional
					if={carousalSections && carousalSections.length >= 4}
				>
					<SectionsTabCarousel carousalSections={carousalSections} />
				</Conditional>
				{carousalSections.map(section => {
					const { title, tourGroupIds, type } = section;
					if (tourGroupIds && tourGroupIds.length > 0) {
						return (
							<div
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
						);
					}
					return null;
				})}
			</CarouselSectionContainer>
			<ExploreSectionContainer className='explore-collections'>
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
					isMobile
				/>
			</ExploreSectionContainer>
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
					isAmp={false}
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
			<DownloadSection />
			<WhyHeadoutStrip />
		</CollectionWrapper>
	);
};

export default connect(mapStateToProps, mapDispatchToProps)(CollectionsPage);
