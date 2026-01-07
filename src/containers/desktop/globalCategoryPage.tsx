import React, { useCallback, useEffect, useState } from 'react';
import { connect, useSelector } from 'react-redux';
import dynamic from 'next/dynamic';
import { withRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled, { css } from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import withCookies from 'HOC/withCookies';

import type { TBlogPostType } from 'Components/common/blogsSection/interface';
import BreadCrumb from 'Components/common/breadCrumb';
import Conditional from 'Components/common/conditional';
import LazyComponent from 'Components/common/lazyComponent';
import LH1 from 'Components/common/localizedTags/localizedHeading1';
import LH2 from 'Components/common/localizedTags/localizedHeading2';

import { trackPageView, trackSectionViews } from 'Utils/analytics';
import { getProductListCatSubcatId } from 'Utils/categoryUtils';
import type { getCategoriesAndSubCategoriesInfo } from 'Utils/collectionsUtils';
import { getBreadCrumbsForFilterViewPage } from 'Utils/collectionsUtils';
import { createSanitisedIdentifer, isBlogSupportedLang } from 'Utils/gen';
import HelmetUtilities from 'Utils/helmetUtils';
import {
	getBlogsByCategoryId,
	getBlogsBySubCategoryId,
	getCategoriesInfoById,
	getCity,
	getCollectionCardIdsByCategoryId,
	getCollectionCardIdsBySubcategoryId,
	getCountryFromCurrentCity,
	getNearByCityCodes,
	getProductListByCityCode,
	getSubCategoriesInfoById,
	isBot as isBotFromStateUtils,
} from 'Utils/stateUtils';
import type { getLocationObjectFromRouter } from 'Utils/urlUtils';
import {
	getFilters,
	getPageNumberFromPageSortingParams,
	hasUrlSortingParams,
} from 'Utils/urlUtils';

import {
	fetchProductList,
	fetchProductListByCategoryId,
	fetchProductListBySubCategoryId,
} from 'Thunks/productList';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	GLOBAL_CATEGORY_PAGE,
} from 'Constants/analytics';
import {
	CATEGORY_TYPE,
	FILTER_VIEW_PAGE_TYPE,
	GLOBAL_CITY_CODE,
	NEXT_NEW_PRODUCTS_PAGINATION,
	PAGE_TYPE,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const PopularAttractionSection = dynamic(
	() =>
		import(
			/* webpackChunkName: "popularAttractionsSection" */ 'Containers/desktop/popularAttractionsSection'
		),
);
const ProductCardGrid = dynamic(
	() =>
		import(
			/* webpackChunkName: "productCardGrid" */ 'Components/common/productCardGrid'
		),
);
const ProductsNotFound = dynamic(
	() =>
		import(
			/* webpackChunkName: "productsNotFound" */ 'Components/desktop/productsNotFound'
		),
);
const BlogsSection = dynamic(
	() =>
		import(
			/* webpackChunkName: "blogsSection" */ 'Components/common/blogsSection'
		),
);
const LongFormContent = dynamic(
	() =>
		import(
			/* webpackChunkName: "longFormContent" */ 'Components/common/longFormContent'
		),
);
const SubCategoryCarousel = dynamic(
	() =>
		import(
			/* webpackChunkName: "subCategoryCarousel" */ 'Components/common/subCategoryCarousel'
		),
);
const ThingsToDoSection = dynamic(
	() =>
		import(
			/* webpackChunkName: "thingsToDoSection" */ 'Components/common/thingsToDoSection'
		),
);
const DownloadAppSection = dynamic(
	() =>
		import(
			/* webpackChunkName: "downloadAppSection" */ 'Components/common/downloadAppSection'
		),
);
const NearByCitiesCarousel = dynamic(
	() =>
		import(
			/* webpackChunkName: "nearByCitiesCarousel" */ 'Components/desktop/nearByCitiesCarousel'
		),
);
const ProductListSortAndCount = dynamic(() =>
	import(
		/* webpackChunkName: "productListSortAndCount" */ 'Components/common/productListSortAndCount'
	).then(mod => mod.ProductListSortAndCount),
);

/* types */
export type TGlobalCategoryPageProps = {
	cityCode: string;
	location: ReturnType<typeof getLocationObjectFromRouter>;
	pageSortingParams: string;
	city: any;
	entityDetails: any;
	categoryId: string;
	subCategoryId: string;
	pageType: string;
	lang: string;
	collectionIds: Array<string>;
	blogPosts: Array<TBlogPostType>;
	categoriesAndSubCategoriesInfoByCityCode: ReturnType<
		typeof getCategoriesAndSubCategoriesInfo
	>;
	categoriesAndSubCategoriesInfoWorldWide: ReturnType<
		typeof getCategoriesAndSubCategoriesInfo
	>;
	categoryDetails?: any;
	citiesMap: any;
	offset: number;
	limit: number;
	productListInfo: any;
	isSubCategoryPage: boolean;
	helmetFunctions: any;
	onFetchProductList: (args: {
		cityCode: any;
		queryParams: any;
		nextPageUrl: any;
	}) => void;
	prismicLongFormContent: Record<string, any>;
	nearByCityCodes: Array<string>;
	query: Record<string, any>;
};

/* Styled Components */
const CategoryPageWrapper = styled.div`
	&.tourlist-wrapper {
		padding: 2rem 0 0;
		margin: auto;
		max-width: 75rem;
		min-width: 75rem;
		overflow: visible;
	}

	&.full-width .main-content-wrapper {
		width: 100%;
	}

	.top-experiences-heading {
		margin: ${({
			// @ts-expect-error TS(2339): Property 'isTourListPage' does not exist on type '... Remove this comment to see the full error message
			isTourListPage,
		}) => (isTourListPage ? '0 0 2rem' : '3.625rem 0 1.5rem')};
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};
	}

	.products-not-found {
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: center;

		svg {
			height: 25rem;
			width: 25rem;
		}
	}
`;

const CategoryNameContainer = styled.div<{ $isTourListPage: boolean }>`
	display: flex;
	justify-content: space-between;
	position: relative;

	.category-name {
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.DISPLAY_SMALL)};

		${({ $isTourListPage }) =>
			$isTourListPage &&
			css`
				margin-bottom: 16px;
			`}
	}
`;

const BreadCrumbContainer = styled.div`
	width: 100%;
	max-width: 75rem;
	min-width: 62.5rem;
	margin: 0 auto 1.5rem;
`;

const SpaceBlock = styled.div`
	width: 100%;
	height: ${({
		// @ts-expect-error TS(2339): Property 'space' does not exist on type 'Pick<Deta... Remove this comment to see the full error message
		space,
	}) => `${space}rem`};
`;

const FeedSectionContainer = styled.div`
	margin: 4.5rem 0 0;
`;

const GlobalCategoryPageElements = ({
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
}: TGlobalCategoryPageProps) => {
	const [pageSortingParams, setPageSortingParams] = useState(
		pageSortingParamsProp,
	);
	const isBot = useSelector(state => isBotFromStateUtils(state));
	const country = useSelector(state => getCountryFromCurrentCity(state));
	const { code: countryCode } = country || {};

	const sendPageViewEvent = () => {
		trackPageView({
			pageType: PAGE_TYPE.CATEGORY,
			[ANALYTICS_PROPERTIES.ENTITY_TYPE]:
				FILTER_VIEW_PAGE_TYPE.CATEGORY === pageType
					? CATEGORY_TYPE.CATEGORY
					: CATEGORY_TYPE.SUB_CATEGORY,
			...(countryCode && {
				[ANALYTICS_PROPERTIES.COUNTRY_CODE]: countryCode,
			}),
		});
	};

	const inferredPageNo =
		getPageNumberFromPageSortingParams(pageSortingParams);

	const doesUrlContainsSortingParams = hasUrlSortingParams(pageSortingParams);

	useEffect(() => {
		sendPageViewEvent();
	}, []);

	const onFetchProductListCallback = useCallback((args: any) => {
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
		cityUrlSlugs = city.urlSlugs;
		cityId = id;
	}
	const { isLoading, nextPageUrl, productIds, nextOffset, totalItems } =
		getProductListCatSubcatId(
			productListInfo,
			pageSortingParams,
			subCategoryId,
			categoryId,
		);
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
	const PRODUCT_LIST_LIMIT = isBot
		? 2 * NEXT_NEW_PRODUCTS_PAGINATION
		: NEXT_NEW_PRODUCTS_PAGINATION;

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
						<CategoryNameContainer $isTourListPage={isTourListPage}>
							<LH1 className={'category-name'}>
								{heading ??
									strings.formatString(
										strings.CTP_CFP_TOP_EXP_IN_CITY.title,
										cityDisplayName,
									)}
							</LH1>
						</CategoryNameContainer>

						<Conditional if={!isTourListPage}>
							<SubCategoryCarousel
								lang={lang}
								cityCode={cityCode}
								selectedCategoryId={Number(categoryId)}
								subCategoryCarousel
								isSubCategoryPage={isSubCategoryPage}
								subCategoryId={Number(subCategoryId)}
								useAsLink={true}
							/>
						</Conditional>

						<Conditional if={collectionIds?.length >= 3}>
							<PopularAttractionSection
								collectionIds={collectionIds}
								categoryId={categoryId}
								subCategoryId={subCategoryId}
							/>
						</Conditional>
						<Conditional if={!isTourListPage}>
							<LH2 className='top-experiences-heading'>
								{cityDisplayName
									? strings.formatString(
											strings.CTP_CFP_TOP_EXP_IN_CITY
												.title,
											cityDisplayName,
									  )
									: strings.COLLECTIONS_PAGE.TOP_EXPERIENCES}
							</LH2>
						</Conditional>
						<ProductListSortAndCount
							isLoading={isLoading}
							totalItems={totalItems}
							cityCode={cityCode}
							productIds={productIds}
							location={location}
							pageSortingParams={pageSortingParams}
							setPageSortingParams={setPageSortingParams}
							fetchTopExperiencesProducts={
								onFetchProductListCallback
							}
							showRecommended={isTourListPage}
							defaultSortMode={
								isTourListPage ? 'RECOMMENDED' : 'POPULARITY'
							}
						/>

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
									categoryId={Number(categoryId)}
									showShowMore={!!nextOffset}
									showMoreClickCallback={
										onFetchProductListCallback
									}
									setPageSortingParams={setPageSortingParams}
									totalItems={totalItems}
									parentIdentifier={createSanitisedIdentifer(
										`${strings.COLLECTIONS_PAGE.TOP_EXPERIENCES}-${name}`,
									)}
									cardsToLoad={PRODUCT_LIST_LIMIT}
								/>
							)}
						</div>
					</div>
				</div>

				<Conditional if={blogPosts.length && isBlogSupportedLang(lang)}>
					<LazyComponent>
						<BlogsSection posts={blogPosts} pageType={pageType} />
					</LazyComponent>
				</Conditional>
				<LazyComponent>
					<ThingsToDoSection
						cityDisplayName={cityDisplayName}
						cityCode={cityCode}
						lang={lang}
						categoryId={Number(categoryId)}
						showStarredCategories={cityCode !== GLOBAL_CITY_CODE}
					/>
				</LazyComponent>

				<Conditional if={slices}>
					<LongFormContent
						slices={slices}
						lfcSuffixOverride={lfcSuffixOverride}
						entityDisplayName={nameFromEntityInfo}
						wrapInFAQSchema={wrapInFAQSchema}
					/>
				</Conditional>

				<Conditional if={showNearbyCities}>
					<LazyComponent>
						<FeedSectionContainer>
							<NearByCitiesCarousel
								onScrollIntoView={trackSectionViews(
									ANALYTICS_EVENTS.GLOBAL_CATEGORY_PAGE
										.SECTION_VIEWED,
									GLOBAL_CATEGORY_PAGE.NEARBY_CITIES,
								)}
							/>
						</FeedSectionContainer>
					</LazyComponent>
				</Conditional>
				{/* @ts-expect-error TS(2769): No overload matches this call. */}
				<SpaceBlock space={3.8} />
				<LazyComponent>
					<DownloadAppSection />
				</LazyComponent>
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
	const { lang, subCategoryId, categoryId, pageType, productListLimit } =
		ownProps;
	let fetchProductListFunc: any;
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
				fetchProductListFunc({
					cityCode,
					subCategoryId,
					categoryId,
					params: queryParams,
					nextPageUrl,
					limit: productListLimit,
					lang,
				}),
			);
		},
	};
};

const connectGlobalCategoryPage = connect(mapStateToProps, mapDispatchToProps);

const GlobalCategoryPage = withRouter(
	connectGlobalCategoryPage(withCookies(GlobalCategoryPageElements)),
);

export default GlobalCategoryPage;
