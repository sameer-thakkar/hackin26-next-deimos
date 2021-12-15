// @ts-nocheck
/* Node Dependencies */
import React from 'react';
import styled from 'styled-components';
import { connect, useDispatch } from 'react-redux';
import { getFontDetailsByLabel } from '@headout/aer';
import classNames from 'classnames';
import Head from 'next/head';
import { useAmp } from 'next/amp';

/* Components/Containers */
import BreadCrumb from 'Components/common/breadCrumb';
import LH1 from 'Components/common/localizedTags/localizedHeading1';
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import ComparisonTable from 'Containers/desktop/comparisonTable';
import Conditional from 'Components/common/conditional';
import PageLoader from 'Components/common/pageLoader';
import withCookies from 'HOC/withCookies';
import ProductCardGrid from 'Components/common/productCardGrid';
import TopAttractionSection from 'Components/desktop/topAttractionSection';
import ThingsToDoSection from 'Components/desktop/thingsToDoSection';
import CategoryLongForm from 'Components/common/categoryLongForm';
import DownloadAppSection from 'Components/desktop/downloadAppSection';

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
`;

const HeadingSection = styled.div`
	width: 100%;
	max-width: 120em;
	min-width: 100em;
	margin: 4.8rem auto;

	.collection-name {
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.DISPLAY_SMALL)};
	}
`;

const BreadCrumbContainer = styled.div`
	width: 100%;
	max-width: 120em;
	min-width: 100em;
	margin: 7.2rem auto 3.2rem;
`;

const SectionContainer = styled.div`
	max-width: 120em;
	min-width: 100em;
	display: flex;
	margin: 0 auto;
	flex-direction: column;
	width: 100%;
`;

const SpaceBlock = styled.div`
	width: 100%;
	height: 1.6em;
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
	prismicCategoryContent,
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
	} = collectionsInfo;
	const city = getCity(citiesMap, cityCode);
	const { displayName, urlSlugs } = city;
	const { slices, lfcSuffixOverride } = prismicCategoryContent || {};
	const dispatch = useDispatch();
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

	const paginationSuffix = inferredPageNo
		? `${strings.formatString(strings.PAGE_NO_UI, inferredPageNo)}`
		: '';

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
				<HelmetUtilities {...helmetFunctions} pageNo={inferredPageNo} />
				<HeadingSection>
					<LH1 className={'collection-name'}>
						{`${collectionDisplayName}${paginationSuffix}`}
					</LH1>
				</HeadingSection>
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
				/>
				<ThingsToDoSection
					cityDisplayName={displayName}
					cityCode={cityCode}
					lang={lang}
				/>
				<Conditional if={slices}>
					<CategoryLongForm
						slices={slices}
						lfcSuffixOverride={lfcSuffixOverride}
						collectionDisplayName={collectionDisplayName}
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
