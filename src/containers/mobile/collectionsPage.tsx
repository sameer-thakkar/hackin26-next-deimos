// @ts-nocheck
/* Node Dependencies */
import React from 'react';
import styled from 'styled-components';
import { connect } from 'react-redux';
import classNames from 'classnames';
import { useDispatch } from 'react-redux';
import { getFontDetailsByLabel } from '@headout/aer';

/* Components/Containers */
import TopAttractionSection from 'Components/mobile/topAttractionSection';
import LH1 from 'Components/common/localizedTags/localizedHeading1';
import Conditional from 'Components/common/conditional';
import ProductCardGrid from 'Components/common/productCardGrid';
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import DescriptiveProductCard from 'Containers/mobile/descriptiveProductCards';
import ThingsToDoSection from 'Components/mobile/thingsToDoSection';
import CategoryLongForm from 'Components/common/categoryLongForm';
import BreadCrumb from 'Components/common/breadCrumb';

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
import { COLLECTION_PAGE_SECTIONS } from 'Constants/constants';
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
	overflow: hidden;

	.mobile-grid-wrapper {
		flex-direction: column;
		padding: 0 1.6rem 1.6rem 0.4rem;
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

const HeadingSection = styled.div`
	margin-top: 3.2em;
	padding: 0 1.6em;
	.collection-name {
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};
	}
`;

const ExploreSectionContainer = styled.div`
	margin: 0 1.6em;
	display: flex;
	flex-direction: column;
	width: 100%;
	&.explore-collections {
		margin: 4em 1.6em 0 1.6em;
	}
`;

const SpaceBlock = styled.div`
	width: 100%;
	height: 2.4em;
`;

const SectionSpaceBlock = styled.div`
	width: 100%;
	height: 4.8em;
`;

const BreadCrumbContainer = styled.div`
	width: 100%;
	margin: 1.2em 1.6em;
`;

const CollectionsPage = ({
	collectionsInfo,
	lang,
	location,
	prismicCategoryContent,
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
	} = collectionsInfo;
	const city = getCity(citiesMap, cityCode);
	const { displayName, urlSlugs } = city;
	const dispatch = useDispatch();
	const { slices } = prismicCategoryContent || {};
	const comparisonTableInfo =
		collectionSectionProductMap[COLLECTION_PAGE_SECTIONS.HEADOUT_PICKS];
	const { tourGroupIds: picksInfoIds } = comparisonTableInfo;
	const {
		isLoading,
		nextPageUrl,
		productIds,
		nextOffset,
		totalItems,
	} = getProductListDetails(productListInfo, pageSortingParams);
	React.useEffect(() => {
		dispatch(changeCity({ cityCode }));
		storeLastVisitedCollection(collectionsInfo);
	}, []);
	const ampClassName = classNames({
		'is-amp': isAmp,
	});
	return (
		<CollectionWrapper className={ampClassName}>
			<HelmetUtilities {...helmetFunctions} />
			<HeadingSection>
				<LH1 className={'collection-name'}>{collectionDisplayName}</LH1>
			</HeadingSection>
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
			<Conditional
				if={
					picksInfoIds &&
					picksInfoIds.length >= 1 &&
					picksInfoIds.length <= 3
				}
			>
				<ExploreSectionContainer>
					<FeedSectionHeader
						title={strings.CTP_CFP_HEADOUT_PICKS.title}
						headingType={'h2'}
						newDesignSystem
					/>
					<SpaceBlock />
					{picksInfoIds.map(id => (
						<DescriptiveProductCard
							id={id}
							fullWidthCards
							lang={lang}
							comparisonTableInfo={comparisonTableInfo}
						/>
					))}
				</ExploreSectionContainer>
			</Conditional>
			<TopAttractionSection
				cityName={displayName}
				lang={lang}
				cityCode={cityCode}
			/>
			<ThingsToDoSection
				cityDisplayName={displayName}
				cityCode={cityCode}
				lang={lang}
			/>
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
			<Conditional if={slices}>
				<CategoryLongForm slices={slices} isAmp={false} />
			</Conditional>
		</CollectionWrapper>
	);
};

export default connect(mapStateToProps, mapDispatchToProps)(CollectionsPage);
