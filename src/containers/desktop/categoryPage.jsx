/* Node Dependencies */
import React, { useMemo, useCallback, useEffect } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';
import Head from 'next/head';
import dynamic from 'next/dynamic';
import classNames from 'classnames';
import withCookies from 'HOC/withCookies';

/* Components/Containers */
import LH1 from 'Components/common/localizedTags/localizedHeading1';
import ProductsNotFound from 'Components/desktop/productsNotFound';
import { SortOrders } from 'Components/desktop/sortOrders';
import ProductCardGrid from 'Components/common/productCardGrid';
import SubCategoryCarousel from 'Components/desktop/subCategoryCarousel';
import BlogsSection from 'Components/common/blogsSection';
import ThingsToDoSection from 'Components/common/thingsToDoSection';
import Conditional from 'Components/common/conditional';
import BreadCrumb from 'Components/common/breadCrumb';
import DownloadAppSection from 'Components/desktop/downloadAppSection';
const LongFormContent = dynamic(() =>
	import('Components/common/longFormContent'),
);
import TopAttractionCarousel from 'Components/desktop/topAttractionCarousel';
import FeedSectionHeader from 'Components/common/feedSectionHeader';
const CityCardList = dynamic(() => import('Components/common/cityCardListV2'));
const ViewAllLink = dynamic(() => import('Components/desktop/viewAllLink'));

/* Redux Store */
import {
	fetchProductListBySubCategoryId,
	fetchProductListByCategoryId,
	fetchProductList,
} from 'Thunks/productList';
import { fetchBlogPosts } from 'Thunks/blogs';

/* Utilities */
import { getProductListDetails } from 'Utils/categoryUtils';
import { getFilters } from 'Utils/urlUtils';
import { getCitiesHref, getCitiesUrl } from 'Utils/cityUtils';
import { getBreadCrumbsForFilterViewPage } from 'Utils/collectionsUtils';
import {
	getCategoriesInfoById,
	getCity,
	getCollectionCardIdsByCategoryId,
	getCollectionCardIdsBySubcategoryId,
	getProductListByCityCode,
	getSubCategoriesInfoById,
	getBlogsByCategoryId,
	getBlogsBySubCategoryId,
	getNearByCityCodes,
} from 'Utils/stateUtils';
import { trackPageView } from 'Utils/analytics';
import HelmetUtilities from 'Utils/helmetUtils';
import { getPaginatedPageAmpUrl } from 'Utils/metaTagUtils';
import { isBlogSupportedLang } from 'Utils/gen';

/* Constants */
import { strings } from 'Constants/strings';
import {
	CATEGORY_TYPE,
	FILTER_VIEW_PAGE_TYPE,
	GLOBAL_CITY_CODE,
	NEXT_NEW_PRODUCTS_PAGINATION,
	PAGE_TYPE,
	QUERY_PARAM,
} from 'Constants/constants';

/* Typography */
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';

/* Styled Components */
const CategoryPageWrapper = styled.div`
	&.tourlist-wrapper {
		padding: 3.2rem 0 0;
	}

	&.full-width .main-content-wrapper {
		width: 100%;
	}

	.top-experiences-heading {
		margin: ${({ isTourListPage }) =>
			isTourListPage ? '0 0 3.2rem' : '5.8rem 0 3.2rem'};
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
	height: ${({ space }) => `${space}rem`};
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
	onFetchBlogPosts,
	nearByCityCodes,
}) => {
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
				parseInt(queryObject.get(QUERY_PARAM.LIMIT)) /
				NEXT_NEW_PRODUCTS_PAGINATION;
			return pageNo ? pageNo : null;
		} catch (e) {
			return null;
		}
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
		const { cityCode: currentCityCode, displayName, urlSlugs, id } = city;
		cityCode = currentCityCode;
		cityDisplayName = displayName;
		cityUrlSlugs = urlSlugs;
		cityId = id;
	}
	const { isLoading, nextPageUrl, productIds, nextOffset, totalItems } =
		getProductListDetails(productListInfo, pageSortingParams);
	const productsNotFound = !isLoading && productIds.length === 0;
	const { breadcrumbsName, breadcrumbsUrlHref, breadcrumbsUrlAsPath } =
		getBreadCrumbsForFilterViewPage({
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
	const paginatedPageAmpUrl = getPaginatedPageAmpUrl(location);
	const wrapperClassNames = classNames('tourlist-wrapper', {
		'full-width': productsNotFound,
	});
	const isTourListPage = pageType === FILTER_VIEW_PAGE_TYPE.TOUR_LIST_PAGE;
	const showNearbyCities = nearByCityCodes?.length && city && !isTourListPage;
	const isNoIndex = inferredPageNo ? true : helmetFunctions?.isNoIndex;

	useEffect(() => {
		if (cityCode && cityCode !== GLOBAL_CITY_CODE) {
			onFetchBlogPosts({ categoryId, subCategoryId, cityCode });
		}
	}, [categoryId, cityCode, onFetchBlogPosts, subCategoryId]);

	return (
		<>
			<Head>
				{!!paginatedPageAmpUrl && (
					<link rel='amphtml' href={paginatedPageAmpUrl} />
				)}
			</Head>
			<CategoryPageWrapper
				isTourListPage={isTourListPage}
				className={wrapperClassNames}
			>
				<HelmetUtilities
					{...helmetFunctions}
					pageSortingParams={pageSortingParams}
					pageNo={inferredPageNo}
					isNoIndex={isNoIndex}
					isNoIndexFollow={!!inferredPageNo}
				/>

				<BreadCrumbContainer>
					<BreadCrumb
						linkTexts={breadcrumbsName}
						linkUrls={breadcrumbsUrlAsPath}
						linkHrefs={breadcrumbsUrlHref}
					/>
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
								<LH1 className='top-attractions-heading'>
									{strings.POPULAR_THINGS_TO_DO}
								</LH1>
								<TopAttractionCarousel
									lang={lang}
									cityCode={cityCode}
									categoryId={categoryId}
									subCategoryId={subCategoryId}
									isCategoryPage
								/>
							</TopAttractionsWrapper>
						</Conditional>
						<LH1 className='top-experiences-heading'>
							{strings.COLLECTIONS_PAGE.TOP_EXPERIENCES}
						</LH1>
						<ProductCountAndSortingContainer>
							<ProductCountContainer
								className={
									isTourListPage ? 'tour-list-page' : ''
								}
							>
								<span className={'product-count-text'}>
									{totalItems > 1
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
							<Conditional if={totalItems > 1}>
								<SortOrders
									cityCode={cityCode}
									categoryId={categoryId}
									productIds={productIds}
									location={location}
									onFetchProductList={
										onFetchProductListCallback
									}
									subCategoryId={subCategoryId}
									pageSortingParams={pageSortingParams}
									setPageSortingParams={setPageSortingParams}
								/>
							</Conditional>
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
				<ThingsToDoSection
					cityDisplayName={cityDisplayName}
					cityCode={cityCode}
					lang={lang}
					categoryId={Number(categoryId)}
				/>
				<Conditional if={slices}>
					<LongFormContent
						slices={slices}
						isAmp={false}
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
				<SpaceBlock space={3.8} />
				<DownloadAppSection isMid={true} />
			</CategoryPageWrapper>
		</>
	);
};

export const mapStateToProps = (state, ownProps) => {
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

export const mapDispatchToProps = (dispatch, ownProps) => {
	const { lang, subCategoryId, categoryId, pageType } = ownProps;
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
		onFetchProductList({ cityCode, queryParams, nextPageUrl }) {
			dispatch(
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
		onFetchBlogPosts({ cityCode, categoryId, subCategoryId }) {
			dispatch(
				fetchBlogPosts({ categoryId, subCategoryId, city: cityCode }),
			);
		},
	};
};

const connectCategoryPage = connect(mapStateToProps, mapDispatchToProps);

const CategoryPage = withRouter(
	connectCategoryPage(withCookies(CategoryPageElements)),
);

export default CategoryPage;
