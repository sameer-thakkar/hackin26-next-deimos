import React, { useCallback, useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { withRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';
import {
	getCitiesMap as getZCitiesMap,
	getCityByCode as getZCityByCode,
	getCurrentCityCode as getZCurrentCityCode,
	getCurrentCountryCode as getZCurrentCountryCode,
	getNearByCitiesMap as getZNearByCitiesMap,
	getNearByCityCodes as getZNearByCityCodes,
} from 'Zustand/slices/cities/utils';
import type { TStoreState } from 'Zustand/type';
import { useZStore } from 'Zustand/ZustandProvider';

import { Text } from '@headout/eevee';
import { cva } from '@headout/pixie/css';

import withCookies from 'HOC/withCookies';

import type { TBlogPostType } from 'Components/common/blogsSection/interface';
import BreadCrumb from 'Components/common/breadCrumb';
import Conditional from 'Components/common/conditional';
import LazyComponent from 'Components/common/lazyComponent';
import { SpaceBlock } from 'Components/common/spaceBlock';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import { trackPageView, trackSectionViews } from 'Utils/analytics';
import {
	getBreadCrumbsForFilterViewPage,
	type getCategoriesAndSubCategoriesInfo,
	getProductListCatSubcatId,
} from 'Utils/categoryUtils';
import { createSanitisedIdentifer, isBlogSupportedLang } from 'Utils/gen';
import HelmetUtilities from 'Utils/helmetUtils';
import {
	getBlogsByCategoryId,
	getBlogsBySubCategoryId,
	getCategoriesInfoById,
	getCollectionCardIdsByCategoryId,
	getCollectionCardIdsBySubcategoryId,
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
import type { TIntlMessages } from 'I18n/types';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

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
	ANALYTICS_ENTITY_TYPE,
	FILTER_VIEW_PAGE_TYPE,
	GLOBAL_CITY_CODE,
	NEXT_NEW_PRODUCTS_PAGINATION,
	PAGE_TYPE,
} from 'Constants/constants';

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
const Blocks = dynamic(() => import('Components/common/longformBlocks'));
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
const HowHOWorksCarouselSlice = dynamic(
	() =>
		import(
			/* webpackChunkName: "desktopGlobalCategoryHowHowWorksCarouselSlice" */ 'Components/common/howHOWorksCarouselSlice'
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
	/** Bundled next-intl messages from `getAppCommonPageProps` — used by SubCategoryCarousel SSR. */
	messages: TIntlMessages;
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
	payloadLongFormContent: Record<string, any>;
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

const CategoryNameContainer = styled.div`
	display: flex;
	justify-content: space-between;
	position: relative;
`;

const categoryNameStyles = cva({
	base: {
		color: 'semantic.text.grey.2',
		textStyle: 'display.small',
	},
	variants: {
		isTourListPage: {
			true: {
				marginBottom: 'space.16',
			},
			false: {
				marginBottom: 'space.0',
			},
		},
	},
});

const BreadCrumbContainer = styled.div`
	width: 100%;
	max-width: 75rem;
	min-width: 62.5rem;
	margin: 0 auto 1.5rem;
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
	payloadLongFormContent,
	collectionIds,
	pageSortingParams: pageSortingParamsProp,
	blogPosts,
	nearByCityCodes,
	messages,
}: TGlobalCategoryPageProps) => {
	const intl = useIntlAdapter();
	const [pageSortingParams, setPageSortingParams] = useState(
		pageSortingParamsProp,
	);
	const isBot = useAppSelector(state => isBotFromStateUtils(state));
	const countryCode = useZStore(getZCurrentCountryCode);

	useEffect(() => {
		setPageSortingParams(pageSortingParamsProp);
	}, [pageSortingParamsProp]);

	const sendPageViewEvent = () => {
		trackPageView({
			pageType: PAGE_TYPE.CATEGORY,
			[ANALYTICS_PROPERTIES.ENTITY_TYPE]:
				FILTER_VIEW_PAGE_TYPE.CATEGORY === pageType
					? ANALYTICS_ENTITY_TYPE.CATEGORY
					: ANALYTICS_ENTITY_TYPE.SUB_CATEGORY,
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
	const entityNameForBreadcrumb =
		name ?? nameFromEntityInfo ?? intl.t('CATEGORY_PAGE.ALL_CATEGORIES');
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
		intl,
		cityDisplayName,
		cityUrlSlugs,
		categoryId,
		cityId,
		categoryUrlSlugs,
		categoryDisplayName,
		cityCode,
		name: entityNameForBreadcrumb,
	});
	const { payloadData } = payloadLongFormContent || {};
	const wrapperClassNames = `tourlist-wrapper ${
		productsNotFound ? 'full-width' : ''
	}`;

	const payloadBlocks = payloadData?.data?.content?.blocks;
	const isTourListPage = pageType === FILTER_VIEW_PAGE_TYPE.TOUR_LIST_PAGE;
	const showNearbyCities = nearByCityCodes?.length && city && !isTourListPage;
	const isNoIndex = doesUrlContainsSortingParams
		? true
		: helmetFunctions?.isNoIndex;
	const PRODUCT_LIST_LIMIT = isBot
		? 2 * NEXT_NEW_PRODUCTS_PAGINATION
		: NEXT_NEW_PRODUCTS_PAGINATION;
	const categoryNameClass = categoryNameStyles({ isTourListPage });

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
							<Text as='h1' className={categoryNameClass}>
								{heading ??
									intl.formatMessage(
										'CTP_CFP_TOP_EXP_IN_CITY.title',
										cityDisplayName,
									)}
							</Text>
						</CategoryNameContainer>

						<Conditional if={!isTourListPage}>
							<SubCategoryCarousel
								lang={lang}
								cityCode={cityCode}
								messages={messages}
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
							<Text
								as='h2'
								textStyle='heading.large'
								className={'top-experiences-heading'}
							>
								{cityDisplayName
									? intl.formatMessage(
											'CTP_CFP_TOP_EXP_IN_CITY.title',
											cityDisplayName,
									  )
									: intl.t(
											'COLLECTIONS_PAGE.TOP_EXPERIENCES',
									  )}
							</Text>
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
							isAutomatedProductRankings={!isTourListPage}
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
										`${intl.t(
											'COLLECTIONS_PAGE.TOP_EXPERIENCES',
										)}-${entityNameForBreadcrumb}`,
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
				<Conditional if={payloadBlocks?.length}>
					<Blocks blocks={payloadBlocks} />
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
				<SpaceBlock space={4} />
				<Conditional if={lang === 'en'}>
					<HowHOWorksCarouselSlice
						sectionViewedEvent={
							ANALYTICS_EVENTS.GLOBAL_CATEGORY_PAGE.SECTION_VIEWED
						}
					/>
					<SpaceBlock space={4} />
				</Conditional>
				<LazyComponent>
					<DownloadAppSection />
				</LazyComponent>
			</CategoryPageWrapper>
		</>
	);
};

export const mapStateToProps = (state: any, ownProps: any) => {
	const {
		location,
		cityCode,
		query,
		categoryId,
		subCategoryId,
		pageType,
		lang: pageLang,
	} = ownProps;
	// Prefer locale from page props (SSR / client navigation JSON). `query.lang`
	// is often missing on the client for dynamic `[lang]` routes, which would
	// otherwise clear `lang` and make link slugs fall back to English.
	const { offset, limit, lang: queryLang } = query;
	const lang = pageLang ?? queryLang;
	const zState = ownProps?.zState ?? {};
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
				displayName: null,
			};
			blogPosts = [];
			break;
	}
	const filters = getFilters(location);
	const city =
		cityCode && cityCode !== GLOBAL_CITY_CODE
			? getZCityByCode(zState, cityCode)
			: null;
	const productListInfo = getProductListByCityCode(state, cityCode);
	const effectiveCurrentCityCode = getZCurrentCityCode(zState) ?? cityCode;
	const nearByCityCodes = getZNearByCityCodes(
		zState,
		effectiveCurrentCityCode,
	);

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

const GlobalCategoryPageElementsWithCookies = withCookies(
	GlobalCategoryPageElements,
);

const selectGlobalCategoryPageZState = (state: TStoreState) => ({
	cities: getZCitiesMap(state),
	nearByCities: getZNearByCitiesMap(state),
});

const ConnectedGlobalCategoryPage = (ownProps: any) => {
	const zState = useZStore(selectGlobalCategoryPageZState);
	const stateProps = useAppSelector((state: any) =>
		mapStateToProps(state, { ...ownProps, zState }),
	);
	const dispatch = useAppDispatch();
	const dispatchProps = useMemo(
		() => mapDispatchToProps(dispatch, ownProps),
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[dispatch],
	);
	return (
		<GlobalCategoryPageElementsWithCookies
			{...ownProps}
			{...stateProps}
			{...dispatchProps}
		/>
	);
};

const GlobalCategoryPage = withRouter(ConnectedGlobalCategoryPage);

export default GlobalCategoryPage;
