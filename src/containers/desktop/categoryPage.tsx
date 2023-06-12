import React, { useCallback, useEffect, useMemo } from 'react';
import { connect } from 'react-redux';
import dynamic from 'next/dynamic';
import { withRouter } from 'next/router';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import withCookies from 'HOC/withCookies';

import BreadCrumb from 'Components/common/breadCrumb';
import Conditional from 'Components/common/conditional';
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import LH1 from 'Components/common/localizedTags/localizedHeading1';
import LH2 from 'Components/common/localizedTags/localizedHeading2';
import ThingsToDoSection from 'Components/common/thingsToDoSection';
import DownloadAppSection from 'Components/desktop/downloadAppSection';
import { SortOrders } from 'Components/desktop/sortOrders';

import { trackPageView } from 'Utils/analytics';
import { getProductListDetails } from 'Utils/categoryUtils';
import { getCitiesHref, getCitiesUrl } from 'Utils/cityUtils';
import { getBreadCrumbsForFilterViewPage } from 'Utils/collectionsUtils';
import { getDecodedUrlSlugs, isBlogSupportedLang } from 'Utils/gen';
import HelmetUtilities from 'Utils/helmetUtils';
import {
	getBlogsByCategoryId,
	getBlogsBySubCategoryId,
	getCategoriesInfoById,
	getCity,
	getCollectionCardIdsByCategoryId,
	getCollectionCardIdsBySubcategoryId,
	getNearByCityCodes,
	getProductListByCityCode,
	getSubCategoriesInfoById,
} from 'Utils/stateUtils';
import { getFilters } from 'Utils/urlUtils';

import {
	fetchProductList,
	fetchProductListByCategoryId,
	fetchProductListBySubCategoryId,
} from 'Thunks/productList';

import {
	CATEGORY_TYPE,
	FILTER_VIEW_PAGE_TYPE,
	GLOBAL_CITY_CODE,
	NEXT_NEW_PRODUCTS_PAGINATION,
	PAGE_TYPE,
	QUERY_PARAM,
	SORT_FILTER_KEYS,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const TopAttractionCarousel = dynamic(
	() => import('Components/desktop/topAttractionCarousel'),
);
const ProductCardGrid = dynamic(
	() => import('Components/common/productCardGrid'),
);
const ProductsNotFound = dynamic(
	() => import('Components/desktop/productsNotFound'),
);
const CityCardList = dynamic(() => import('Components/common/cityCardListV2'));
const ViewAllLink = dynamic(() => import('Components/desktop/viewAllLink'));
const BlogsSection = dynamic(() => import('Components/common/blogsSection'));
const LongFormContent = dynamic(
	() => import('Components/common/longFormContent'),
);
const SubCategoryCarousel = dynamic(
	() => import('Components/desktop/subCategoryCarousel'),
);

/* Styled Components */
const CategoryPageWrapper = styled.div`
	&.tourlist-wrapper {
		padding: 3.2rem 0 0;
	}

	&.full-width .main-content-wrapper {
		width: 100%;
	}

	.top-experiences-heading {
		margin: ${({
			// @ts-expect-error TS(2339): Property 'isTourListPage' does not exist on type '... Remove this comment to see the full error message
			isTourListPage,
		}) => (isTourListPage ? '0 0 3.2rem' : '5.8rem 0 3.2rem')};
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};
	}

	.products-not-found {
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: center;
		svg {
			height: 40em;
			width: 40em;
		}
	}
`;

const CategoryNameContainer = styled.div`
	display: flex;
	justify-content: space-between;
	position: relative;

	.category-name {
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.DISPLAY_SMALL)};
	}
`;

const TopAttractionsWrapper = styled.div`
	margin-top: 4.8rem;

	.top-attractions-heading {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};
	}
`;

const ProductCountAndSortingContainer = styled.div`
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin-bottom: -0.4rem;
`;

const ProductCountContainer = styled.div`
	&.tour-list-page {
		margin-top: 2.4em;
	}

	.product-count-text {
		color: ${colors.GREY['66']};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
	}
`;

const BreadCrumbContainer = styled.div`
	width: 100%;
	max-width: 120em;
	min-width: 100em;
	margin: 0 auto 2.4rem;
`;

const SpaceBlock = styled.div`
	width: 100%;
	height: ${({
		// @ts-expect-error TS(2339): Property 'space' does not exist on type 'Pick<Deta... Remove this comment to see the full error message
		space,
	}) => `${space}rem`};
`;

const FeedSectionContainer = styled.div`
	margin: 7.2rem 0 0;
`;

const CategoryPageElements = ({
	location,
	city,
	pageType,
	helmetFunctions,
	onFetchProductList,
	lang,
	categoryId,
	productListInfo,
	entityDetails,
	isSubCategoryPage,
	subCategoryId,
	categoryDetails,
	prismicLongFormContent,
	collectionIds,
	pageSortingParams: pageSortingParamsProp,
	blogPosts,
	nearByCityCodes,
}: any) => {
	const [pageSortingParams, setPageSortingParams] = React.useState(
		pageSortingParamsProp,
	);

	const sendPageViewEvent = () => {
		trackPageView({
			pageType: PAGE_TYPE.CATEGORY,
			'Entity Type':
				FILTER_VIEW_PAGE_TYPE.CATEGORY === pageType
					? CATEGORY_TYPE.CATEGORY
					: CATEGORY_TYPE.SUB_CATEGORY,
		});
	};

	const inferredPageNo = useMemo(() => {
		try {
			const queryObject = new URLSearchParams(pageSortingParams);
			const pageNo =
				// @ts-expect-error TS(2345): Argument of type 'string | null' is not assignable... Remove this comment to see the full error message
				parseInt(queryObject.get(QUERY_PARAM.LIMIT)) /
				NEXT_NEW_PRODUCTS_PAGINATION;
			return pageNo ? pageNo : null;
		} catch (e) {
			return null;
		}
	}, [pageSortingParams]);

	const doesUrlContainsSortingParams = useMemo(() => {
		const queryObject = new URLSearchParams(pageSortingParams);
		return (
			queryObject.has(SORT_FILTER_KEYS[0]) ||
			queryObject.has(SORT_FILTER_KEYS[1])
		);
	}, [pageSortingParams]);

	useEffect(() => {
		sendPageViewEvent();
	}, []);

	const onFetchProductListCallback = useCallback(args => {
		onFetchProductList(args);
	}, []);

	const {
		displayName: name,
		name: nameFromEntityInfo,
		heading,
	} = entityDetails;
	let categoryUrlSlugs;
	let categoryDisplayName, categoryHeading;
	if (categoryDetails) {
		const { urlSlugs, displayName, name, heading } = categoryDetails;
		categoryUrlSlugs = urlSlugs;
		categoryDisplayName = displayName || name;
		categoryHeading = heading;
	}
	let cityCode = GLOBAL_CITY_CODE;
	let cityDisplayName = '';
	let cityUrlSlugs;
	let cityId;
	if (city) {
		const { cityCode: currentCityCode, displayName, id } = city;
		cityCode = currentCityCode;
		cityDisplayName = displayName;
		cityUrlSlugs = getDecodedUrlSlugs(city.urlSlugs);
		cityId = id;
	}
	const { isLoading, nextPageUrl, productIds, nextOffset, totalItems } =
		getProductListDetails(productListInfo, pageSortingParams);
	const productsNotFound = !isLoading && productIds.length === 0;
	const { linkTexts, linkUrls } = getBreadCrumbsForFilterViewPage({
		pageType,
		lang,
		cityDisplayName,
		cityUrlSlugs,
		categoryId,
		cityId,
		categoryUrlSlugs,
		categoryDisplayName,
		cityCode,
		name: name || nameFromEntityInfo,
		categoryHeading,
		heading,
	});
	const { slices, lfcSuffixOverride, wrapInFAQSchema } =
		prismicLongFormContent || {};
	const wrapperClassNames = `tourlist-wrapper ${
		productsNotFound ? 'full-width' : ''
	}`;
	const isTourListPage = pageType === FILTER_VIEW_PAGE_TYPE.TOUR_LIST_PAGE;
	const showNearbyCities = nearByCityCodes?.length && city && !isTourListPage;
	const isNoIndex = doesUrlContainsSortingParams
		? true
		: helmetFunctions?.isNoIndex;

	return (
		<>
			<CategoryPageWrapper
				// @ts-expect-error TS(2769): No overload matches this call.
				isTourListPage={isTourListPage}
				className={wrapperClassNames}
			>
				<HelmetUtilities
					{...helmetFunctions}
					pageSortingParams={pageSortingParams}
					pageNo={inferredPageNo}
					isNoIndex={isNoIndex}
					isNoIndexFollow={!!doesUrlContainsSortingParams}
				/>

				<BreadCrumbContainer>
					<BreadCrumb linkTexts={linkTexts} linkUrls={linkUrls} />
				</BreadCrumbContainer>
				<div className='pane-wrapper'>
					<div className='main-content-wrapper'>
						<CategoryNameContainer>
							<LH1 className={'category-name'}>{heading}</LH1>
						</CategoryNameContainer>

						<Conditional if={!isTourListPage}>
							<SubCategoryCarousel
								lang={lang}
								cityCode={cityCode}
								selectedCategoryId={Number(categoryId)}
								subCategoryCarousel
								isSubCategoryPage={isSubCategoryPage}
								subCategoryId={subCategoryId}
							/>
						</Conditional>

						<Conditional if={collectionIds?.length >= 3}>
							<TopAttractionsWrapper>
								<LH2 className='top-attractions-heading'>
									{strings.POPULAR_THINGS_TO_DO}
								</LH2>
								<TopAttractionCarousel
									lang={lang}
									cityCode={cityCode}
									categoryId={categoryId}
									subCategoryId={subCategoryId}
									isCategoryPage
								/>
							</TopAttractionsWrapper>
						</Conditional>
						<LH2 className='top-experiences-heading'>
							{strings.COLLECTIONS_PAGE.TOP_EXPERIENCES}
						</LH2>
						<ProductCountAndSortingContainer>
							<ProductCountContainer
								className={
									isTourListPage ? 'tour-list-page' : ''
								}
							>
								<span className={'product-count-text'}>
									{isLoading
										? strings.LOADING
										: totalItems > 1
										? strings.formatString(
												strings.CATEGORY_PAGE
													.NUMBERS_OF_EXPERIENCES,
												totalItems || 0,
										  )
										: strings.formatString(
												strings.CATEGORY_PAGE
													.NUMBERS_OF_EXPERIENCE,
												totalItems || 0,
										  )}
								</span>
							</ProductCountContainer>
							<SortOrders
								cityCode={cityCode}
								categoryId={categoryId}
								productIds={productIds}
								location={location}
								onFetchProductList={onFetchProductListCallback}
								subCategoryId={subCategoryId}
								pageSortingParams={pageSortingParams}
								setPageSortingParams={setPageSortingParams}
								totalItems={totalItems}
							/>
						</ProductCountAndSortingContainer>
						<div className='products-wrapper'>
							{productsNotFound ? (
								<ProductsNotFound location={location} />
							) : (
								<ProductCardGrid
									location={location}
									productIds={productIds}
									pageSortingParams={pageSortingParams}
									nextOffset={nextOffset}
									isLoading={isLoading}
									nextPageUrl={nextPageUrl}
									showCityName={false}
									cityCode={cityCode}
									categoryId={categoryId}
									showShowMore={!!nextOffset}
									showMoreClickCallback={
										onFetchProductListCallback
									}
									setPageSortingParams={setPageSortingParams}
									totalItems={totalItems}
								/>
							)}
						</div>
					</div>
				</div>

				<Conditional if={blogPosts.length && isBlogSupportedLang(lang)}>
					<BlogsSection posts={blogPosts} pageType={pageType} />
				</Conditional>
				{/* @ts-expect-error TS(2322): Type '{ cityDisplayName: string; cityCode: string;... Remove this comment to see the full error message */}
				<ThingsToDoSection
					cityDisplayName={cityDisplayName}
					cityCode={cityCode}
					lang={lang}
					categoryId={Number(categoryId)}
				/>

				<Conditional if={slices}>
					<LongFormContent
						slices={slices}
						lfcSuffixOverride={lfcSuffixOverride}
						entityDisplayName={nameFromEntityInfo}
						wrapInFAQSchema={wrapInFAQSchema}
					/>
				</Conditional>

				<Conditional if={showNearbyCities}>
					<FeedSectionContainer>
						<FeedSectionHeader
							headingType={'h2'}
							title={strings.NEARBY_CITIES_TO_EXPLORE}
						>
							<ViewAllLink
								// @ts-expect-error TS(2322): Type '{ href: string; to: string; }' is not assign... Remove this comment to see the full error message
								href={getCitiesHref(lang)}
								to={getCitiesUrl(lang)}
							/>
						</FeedSectionHeader>
						<CityCardList
							paramLang={lang}
							preCalculatedCityCodes={nearByCityCodes}
							isNearByCitiesSection
						/>
					</FeedSectionContainer>
				</Conditional>
				{/* @ts-expect-error TS(2769): No overload matches this call. */}
				<SpaceBlock space={3.8} />
				{/* @ts-expect-error TS(2769): No overload matches this call. */}
				<DownloadAppSection isMid={true} />
			</CategoryPageWrapper>
		</>
	);
};

export const mapStateToProps = (state: any, ownProps: any) => {
	const { location, cityCode, query, categoryId, subCategoryId, pageType } =
		ownProps;
	const { offset, limit, lang } = query;
	let entityDetails, collectionIds, blogPosts;
	const categoryDetails = categoryId
		? getCategoriesInfoById(state, categoryId, cityCode)
		: null;
	switch (pageType) {
		case FILTER_VIEW_PAGE_TYPE.CATEGORY:
			entityDetails = categoryDetails;
			collectionIds = getCollectionCardIdsByCategoryId(state, categoryId);
			blogPosts = getBlogsByCategoryId({
				state,
				categoryId,
				city: cityCode,
			});
			break;
		case FILTER_VIEW_PAGE_TYPE.SUB_CATEGORY:
			entityDetails = getSubCategoriesInfoById(
				state,
				subCategoryId,
				cityCode,
			);
			collectionIds = getCollectionCardIdsBySubcategoryId(
				state,
				subCategoryId,
			);
			blogPosts = getBlogsBySubCategoryId({
				state,
				subCategoryId,
				city: cityCode,
			});
			break;
		default:
			entityDetails = {
				displayName: strings.CATEGORY_PAGE.ALL_CATEGORIES,
			};
			blogPosts = [];
			break;
	}
	const filters = getFilters(location);
	const city =
		cityCode && cityCode !== GLOBAL_CITY_CODE
			? getCity(state, cityCode)
			: null;
	const productListInfo = getProductListByCityCode(state, cityCode);
	const nearByCityCodes = getNearByCityCodes(state);

	return {
		productListInfo,
		query,
		city,
		filters,
		entityDetails,
		categoryId,
		subCategoryId,
		location,
		lang,
		offset,
		limit,
		categoryDetails,
		collectionIds,
		blogPosts,
		nearByCityCodes,
	};
};

export const mapDispatchToProps = (dispatch: any, ownProps: any) => {
	const { lang, subCategoryId, categoryId, pageType } = ownProps;
	// @ts-expect-error TS(7034): Variable 'fetchProductListFunc' implicitly has typ... Remove this comment to see the full error message
	let fetchProductListFunc;
	switch (pageType) {
		case FILTER_VIEW_PAGE_TYPE.CATEGORY:
			fetchProductListFunc = fetchProductListByCategoryId;
			break;
		case FILTER_VIEW_PAGE_TYPE.SUB_CATEGORY:
			fetchProductListFunc = fetchProductListBySubCategoryId;
			break;
		default:
			fetchProductListFunc = fetchProductList;
			break;
	}
	return {
		onFetchProductList({ cityCode, queryParams, nextPageUrl }: any) {
			dispatch(
				// @ts-expect-error TS(7005): Variable 'fetchProductListFunc' implicitly has an ... Remove this comment to see the full error message
				fetchProductListFunc({
					cityCode,
					subCategoryId,
					categoryId,
					params: queryParams,
					nextPageUrl,
					limit: NEXT_NEW_PRODUCTS_PAGINATION,
					lang,
				}),
			);
		},
	};
};

const connectCategoryPage = connect(mapStateToProps, mapDispatchToProps);

const CategoryPage = withRouter(
	connectCategoryPage(withCookies(CategoryPageElements)),
);

export default CategoryPage;
