import { useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import classNames from 'classnames';
/* eslint-disable-next-line no-restricted-imports */
import styled, { createGlobalStyle } from 'styled-components';
import {
	getCitiesMap as getZCitiesMap,
	getCityByCode,
	getCurrentCityCode as getZCurrentCityCode,
	getCurrentCountryCode as getZCurrentCountryCode,
} from 'Zustand/slices/cities/utils';
import type { TStoreState } from 'Zustand/type';
import { useZStore } from 'Zustand/ZustandProvider';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { Box, Text } from '@headout/eevee';
import { css, cva } from '@headout/pixie/css';

import withCookies from 'HOC/withCookies';

import type { TGlobalCategoryPageProps } from 'Containers/desktop/globalCategoryPage';
import {
	CategoriesGridSection,
	CategoryBlock,
	HeadingSection,
} from 'Containers/mobile/categoriesPage';

import BreadCrumb from 'Components/common/breadCrumb';
import Conditional from 'Components/common/conditional';
import LazyComponent from 'Components/common/lazyComponent';
import LP from 'Components/common/localizedTags/localizedParagraph';
import { SpaceBlock } from 'Components/common/spaceBlock';

import { NotfoundSvg } from 'Assets/svg/alert/NotfoundSvg';
import { CrossSvg } from 'Assets/svg/crossIcon';
import { ChevronDownSvg } from 'Assets/svg/desktop/chevronDown';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import { trackPageView } from 'Utils/analytics';
import {
	getBreadCrumbsForFilterViewPage,
	getCategoriesAndSubCategoriesInfo,
	getProductListCatSubcatId,
} from 'Utils/categoryUtils';
import {
	createSanitisedIdentifer,
	isBlogSupportedLang,
	onEnterKeyPress,
} from 'Utils/gen';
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
import { removePageQuery } from 'Utils/urlUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

/* Redux Store / Actions */
import {
	fetchProductList,
	fetchProductListByCategoryId,
	fetchProductListBySubCategoryId,
} from 'Thunks/productList';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	ANALYTICS_ENTITY_TYPE,
	FILTER_VIEW_PAGE_TYPE,
	GLOBAL_CITY_CODE,
	NEXT_NEW_PRODUCTS_PAGINATION,
	PAGE_TYPE,
	QUERY_PARAM,
	SORT_FILTER_KEYS,
} from 'Constants/constants';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const ProductCardGrid = dynamic(
	() =>
		import(
			/* webpackChunkName: "product-card-grid" */ 'Components/common/productCardGrid'
		),
);
const TopAttractionCarousel = dynamic(
	() =>
		import(
			/* webpackChunkName: "top-attraction-carousel" */ 'Components/mobile/topAttractionCarousel'
		),
);
const ProductListSortAndCount = dynamic(() =>
	import(
		/* webpackChunkName: "productListSortAndCount" */ 'Components/common/productListSortAndCount'
	).then(mod => mod.ProductListSortAndCount),
);
const BlogsSection = dynamic(
	() =>
		import(
			/* webpackChunkName: "blogsSection" */ 'Components/common/blogsSection'
		),
);
const HorizontalCityCardList = dynamic(
	() =>
		import(
			/* webpackChunkName: "horizontal-city-card-list" */ 'Components/mobile/horizontalCityCardList'
		),
);
const Blocks = dynamic(
	() =>
		import(
			/* webpackChunkName: "longformBlocks" */ 'Components/common/longformBlocks'
		),
);
const PopUpSlide = dynamic(
	() =>
		import(
			/* webpackChunkName: "popup-slide" */ 'Components/mobile/popUpSlide'
		),
);
const ThingsToDoSection = dynamic(
	() =>
		import(
			/* webpackChunkName: "things-to-do-section" */ 'Components/common/thingsToDoSection'
		),
);
const DownloadSection = dynamic(
	() =>
		import(
			/* webpackChunkName: "download-section" */ 'Components/common/downloadAppSection'
		),
);
const HowHOWorksCarouselSlice = dynamic(
	() =>
		import(
			/* webpackChunkName: "mobileGlobalCategoryHowHowWorksCarouselSlice" */ 'Components/common/howHOWorksCarouselSlice'
		),
);
const SubCategoryCarousel = dynamic(
	() =>
		import(
			/* webpackChunkName: "sub-category-carousel" */ 'Components/common/subCategoryCarousel'
		),
);
const WhyHeadoutStrip = dynamic(
	() =>
		import(
			/* webpackChunkName: "why-headout-strip" */ 'Components/mobile/whyHeadoutStrip'
		),
);

/* Styled Components */
const GlobalStyle = createGlobalStyle`
  body {
    overflow: ${({
		// @ts-expect-error TS(2339): Property 'showModal' does not exist on type 'Theme... Remove this comment to see the full error message
		showModal,
	}) => (showModal ? 'hidden' : 'visible')};
  }
`;

const CategoryPageWrapper = styled.div`
	.modal-categories-selection {
		position: absolute;
		bottom: 0;
		padding: 0;
		margin-top: 0;
		border-top-left-radius: 0.625rem;
		border-top-right-radius: 0.625rem;
	}

	.modal-filters-selection {
		border-top-left-radius: 0.625rem;
		border-top-right-radius: 0.625rem;
		height: 220px;
		position: fixed;
		bottom: 0;
		margin-top: auto;
		padding: 0 0 1.25rem;

		.sort-orders {
			padding: 0 1rem;
			margin-top: 0.75rem;
		}
	}

	.mobile-list-wrapper {
		margin-top: 0.75rem;
	}

	.mobile-grid-wrapper {
		flex-direction: column;
		padding: 0 1rem;
		align-items: center;
		overflow-x: hidden;
	}

	.loader-button-container {
		margin: auto;
	}

	.product-list-wrapper {
		margin-bottom: 2rem;
	}
`;
const topExpTitleStyles = cva({
	base: {
		marginLeft: 'space.16',
		color: 'semantic.text.grey.2',
		textStyle: 'heading.regular',
	},
	variants: {
		shouldShowCollections: {
			true: {
				marginTop: 'space.0',
			},
			false: {
				marginTop: 'space.32',
			},
		},
	},
});

const categoryTitleStyles = css({
	color: 'semantic.text.grey.2',
	textStyle: 'heading.medium',
});

const categoryOptionStyles = css({
	color: 'semantic.text.grey.2',
	textStyle: 'ui.label.regular',
});

const CategoryNameContainer = styled.div`
	display: flex;
	margin: 2rem 1rem;
	justify-content: flex-start;
	align-items: center;
	outline: none;

	svg {
		width: 1rem;
		height: 1rem;
		margin-left: 0.5rem;
		margin-top: 0.25rem;

		path {
			stroke: ${colors.GREY['44']};
		}
	}
`;

const TopAttractionsWrapper = styled.div`
	margin-top: 2rem;
`;

const topAttractionTitle = css({
	marginBottom: 'space.12',
	marginLeft: 'space.16',
	textStyle: 'heading.regular',
});

const categoryModalCloseIconStyles = css({
	marginLeft: 'space.8',
	marginTop: 'space.4',
});

const ProductsNotFoundContainer = styled.div`
	display: flex;
	flex-direction: column;
	justify-content: center;
	align-items: center;
	margin: 1.5rem 0;

	svg {
		width: 15rem;
		height: 15rem;
	}

	p.no-results-text {
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
	}
`;

const BreadCrumbContainer = styled.div`
	margin: 0.5rem 1rem 0;
`;

const FeedSectionContainer = styled.div`
	margin: 3rem 0;
	position: relative;

	> .view-all .nearby-cities-see-all {
		top: 0.25rem;
		right: 1rem;
	}
`;

const FeedSectionHeader = styled.div`
	margin: 0 1.5rem 1.5rem;
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
`;

const GlobalCategoryPageElements = ({
	categoryId,
	pageType,
	lang,
	city,
	helmetFunctions,
	location,
	productListInfo,
	onFetchProductList,
	entityDetails,
	categoriesAndSubCategoriesInfoByCityCode,
	categoriesAndSubCategoriesInfoWorldWide,
	isSubCategoryPage,
	subCategoryId,
	categoryDetails,
	payloadLongFormContent,
	collectionIds,
	blogPosts,
	nearByCityCodes,
	messages,
	...props
}: TGlobalCategoryPageProps) => {
	const intl = useIntlAdapter();
	const cities = (props as any).cities ?? {};
	const productCardGridRef = useRef(null);

	const [isCategoryModalOpen, toggleCategoriesModal] = useState(
		props?.query?.[QUERY_PARAM.OPEN_CATEGORIES_TRAY],
	);
	const [pageSortingParams, setPageSortingParams] = useState(
		props.pageSortingParams,
	);
	const isBot = useAppSelector(state => isBotFromStateUtils(state));
	const countryCode = useZStore(getZCurrentCountryCode);

	useEffect(() => {
		sendPageViewEvent();
	}, []);

	useEffect(() => {
		setPageSortingParams(props.pageSortingParams);
	}, [props.pageSortingParams]);

	// Ensure initial fetch occurs for the exact pageSortingParams key if data is missing
	const hasTriggeredInitialFetchRef = useRef(false);

	// Client navigations between global category/subcategory URLs reuse this component;
	// without resetting, the guard stays true and the next page never dispatches fetch,
	// leaving `isLoading` stuck for the new `productListInfo` key.
	useEffect(() => {
		hasTriggeredInitialFetchRef.current = false;
	}, [categoryId, subCategoryId, props.pageSortingParams]);

	useEffect(() => {
		if (hasTriggeredInitialFetchRef.current) return;
		// cityCode is derived below; compute locally for this effect
		let effectiveCityCode = GLOBAL_CITY_CODE;
		if (city) {
			const { cityCode: currentCityCode } = city as any;
			effectiveCityCode = currentCityCode;
		}
		// Use props (SSR / client navigation) so we do not read Redux with a stale
		// query string that still embeds the previous subCategoryId.
		const sortKeyForFetch = props.pageSortingParams;
		const { productIds: initialIds, isLoading: initialLoading } =
			getProductListCatSubcatId(
				productListInfo,
				sortKeyForFetch,
				subCategoryId,
				categoryId,
			);
		if (initialLoading && initialIds.length === 0) {
			onFetchProductList({
				cityCode: effectiveCityCode,
				queryParams: sortKeyForFetch,
				nextPageUrl: null,
			});
			hasTriggeredInitialFetchRef.current = true;
		}
	}, [
		city,
		props.pageSortingParams,
		productListInfo,
		subCategoryId,
		categoryId,
		onFetchProductList,
	]);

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

	const sendPageViewEvent = () => {
		trackPageView({
			pageType: PAGE_TYPE.CATEGORY,
			'Entity Type':
				FILTER_VIEW_PAGE_TYPE.CATEGORY === pageType
					? ANALYTICS_ENTITY_TYPE.CATEGORY
					: ANALYTICS_ENTITY_TYPE.SUB_CATEGORY,
			'Category Id': categoryId,
			...(countryCode && {
				[ANALYTICS_PROPERTIES.COUNTRY_CODE]: countryCode,
			}),
		});
	};

	const onShowCategoriesModalClick = () => {
		toggleCategoriesModal(true);
	};

	const onHideCategoriesModalClick = () => {
		toggleCategoriesModal(false);
		removePageQuery(QUERY_PARAM.OPEN_CATEGORIES_TRAY);
	};

	const {
		displayName: name,
		heading,
		name: nameFromEntityInfo,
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
	let cityDisplayName;
	let cityUrlSlugs;
	let cityId;
	if (city) {
		const { displayName, cityCode: currentCityCode, id } = city;
		cityDisplayName = displayName;
		cityCode = currentCityCode;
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
	const doesCategoryHaveProducts = !isLoading && productIds.length > 0;
	const categoriesGridByCityCode =
		cityCode &&
		cityCode !== GLOBAL_CITY_CODE &&
		categoriesAndSubCategoriesInfoByCityCode.map(
			(categoryAndSubCategoryInfo: any) => {
				const { name, isCategory, as, id } = categoryAndSubCategoryInfo;
				return (
					isCategory && (
						<CategoryBlock
							href={as}
							key={id}
							className={'category-block'}
							as={'a'}
						>
							<Text as='span' className={categoryOptionStyles}>
								{name}
							</Text>
						</CategoryBlock>
					)
				);
			},
		);
	const categoriesGridWorldWide = categoriesAndSubCategoriesInfoWorldWide.map(
		(categoryAndSubCategoryInfo: any) => {
			const { name, isCategory, as, id } = categoryAndSubCategoryInfo;
			return (
				isCategory && (
					<CategoryBlock
						href={as}
						key={id}
						className={'category-block'}
						as={'a'}
					>
						<Text as='span' className={categoryOptionStyles}>
							{name}
						</Text>
					</CategoryBlock>
				)
			);
		},
	);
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
	const categoryPageWrapperClass = classNames({
		'tourlist-wrapper': true,
	});
	const { payloadData } = payloadLongFormContent || {};
	const payloadBlocks = payloadData?.data?.content?.blocks;

	const showNearbyCities =
		nearByCityCodes?.length &&
		city &&
		pageType !== FILTER_VIEW_PAGE_TYPE.TOUR_LIST_PAGE;
	const isNoIndex = doesUrlContainsSortingParams
		? true
		: helmetFunctions?.isNoIndex;
	const shouldShowCollections = collectionIds?.length >= 3;
	const PRODUCT_LIST_LIMIT = isBot
		? 2 * NEXT_NEW_PRODUCTS_PAGINATION
		: NEXT_NEW_PRODUCTS_PAGINATION;
	const topExpClass = topExpTitleStyles({ shouldShowCollections });
	const isTourListPage = pageType === FILTER_VIEW_PAGE_TYPE.TOUR_LIST_PAGE;

	return (
		<>
			<CategoryPageWrapper
				className={categoryPageWrapperClass}
				// @ts-expect-error TS(2769): No overload matches this call.
				hasCollections={collectionIds?.length >= 3}
			>
				<GlobalStyle />
				<HelmetUtilities
					{...helmetFunctions}
					pageSortingParams={pageSortingParams}
					pageNo={inferredPageNo}
					isNoIndex={isNoIndex}
					isNoIndexFollow={!!doesUrlContainsSortingParams}
				/>
				<BreadCrumbContainer>
					<BreadCrumb
						linkTexts={linkTexts}
						linkUrls={linkUrls}
						isMobile
					/>
				</BreadCrumbContainer>
				<CategoryNameContainer
					onClick={onShowCategoriesModalClick}
					onKeyDown={e =>
						onEnterKeyPress(e, toggleCategoriesModal, true)
					}
					role={'button'}
					tabIndex={0}
				>
					<Text as='h2' className={categoryTitleStyles}>
						{heading
							? heading
							: intl.formatMessage(
									'CTP_CFP_TOP_EXP_IN_CITY.title',
									cityDisplayName ?? '',
							  )}
					</Text>
					<ChevronDownSvg />
				</CategoryNameContainer>

				<Conditional
					if={pageType !== FILTER_VIEW_PAGE_TYPE.TOUR_LIST_PAGE}
				>
					<SubCategoryCarousel
						lang={lang}
						cityCode={cityCode}
						messages={messages}
						selectedCategoryId={Number(categoryId)}
						subCategoryCarousel
						isSubCategoryPage={isSubCategoryPage}
						subCategoryId={Number(subCategoryId)}
						useAsLink={true}
						trackSectionIntersection={false}
					/>
				</Conditional>

				<Conditional if={shouldShowCollections}>
					<TopAttractionsWrapper>
						<Text as='h2' className={topAttractionTitle}>
							{intl.t('POPULAR_THINGS_TO_DO')}
						</Text>
						<TopAttractionCarousel
							lang={lang}
							cityCode={cityCode}
							categoryId={categoryId}
							subCategoryId={subCategoryId}
							isCategoryPage
						/>
					</TopAttractionsWrapper>
				</Conditional>

				<Conditional
					if={pageType !== FILTER_VIEW_PAGE_TYPE.TOUR_LIST_PAGE}
				>
					<Text as='h2' className={topExpClass}>
						{cityDisplayName
							? intl.formatMessage(
									'CTP_CFP_TOP_EXP_IN_CITY.title',
									cityDisplayName,
							  )
							: intl.t('COLLECTIONS_PAGE.TOP_EXPERIENCES')}
					</Text>
				</Conditional>
				<ProductListSortAndCount
					totalItems={totalItems}
					cityCode={cityCode}
					productIds={productIds}
					location={location}
					pageSortingParams={pageSortingParams}
					setPageSortingParams={setPageSortingParams}
					fetchTopExperiencesProducts={onFetchProductList}
					isMobile={true}
					isLoading={isLoading}
					isAutomatedProductRankings={!isTourListPage}
				/>

				<div className='feed-container' ref={productCardGridRef}>
					{!doesCategoryHaveProducts && !isLoading ? (
						<ProductsNotFoundContainer>
							<NotfoundSvg />
							<LP className={'no-results-text'}>
								{intl.t('CATEGORY_PAGE.NO_RESULTS_FOUND')}
							</LP>
						</ProductsNotFoundContainer>
					) : (
						<>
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
								showMoreClickCallback={onFetchProductList}
								totalItems={totalItems}
								setPageSortingParams={setPageSortingParams}
								isMobile
								isFilterPage
								eagerLoadFirstImage
								productIdentifier={createSanitisedIdentifer(
									`${intl.t(
										'COLLECTIONS_PAGE.TOP_EXPERIENCES',
									)}-${entityDetails.id}`,
								)}
								cardsToLoad={PRODUCT_LIST_LIMIT}
							/>
						</>
					)}
				</div>

				<PopUpSlide
					visible={isCategoryModalOpen}
					isSelectorModal
					onClose={onHideCategoriesModalClick}
					fullHeight={false}
					allowTouchEvents
					zIndex={100001} //header's zIndex
				>
					<HeadingSection>
						<Text as='h2' className={'name'}>
							{cityCode && cityCode !== GLOBAL_CITY_CODE
								? intl.formatMessage(
										'CATEGORY_PAGE.CATEGORIES_CITY',
										cityDisplayName,
								  )
								: intl.t('CATEGORY_PAGE.CATEGORIES_GLOBAL')}
						</Text>

						<Box className={categoryModalCloseIconStyles}>
							<CrossSvg onClick={onHideCategoriesModalClick} />
						</Box>
					</HeadingSection>

					<CategoriesGridSection data-qa-marker='qaid-dropdown-options-category-container'>
						{cityCode && cityCode !== GLOBAL_CITY_CODE
							? categoriesGridByCityCode
							: categoriesGridWorldWide}
					</CategoriesGridSection>
				</PopUpSlide>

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
						isMobile
						mwebPagePadding='16px'
					/>
				</LazyComponent>

				<Conditional if={payloadBlocks?.length}>
					<Blocks blocks={payloadBlocks} />
				</Conditional>

				<Conditional if={showNearbyCities}>
					<LazyComponent>
						<FeedSectionContainer>
							<FeedSectionHeader>
								{intl.t('NEARBY_CITIES_TO_EXPLORE')}
							</FeedSectionHeader>
							<HorizontalCityCardList
								paramLang={lang}
								cityCodes={nearByCityCodes}
								citiesMap={cities}
								isNearbyCities
								showViewAll
								showChevron
							/>
						</FeedSectionContainer>
					</LazyComponent>
				</Conditional>

				<Conditional if={lang === 'en'}>
					<HowHOWorksCarouselSlice
						isMobile
						sectionViewedEvent={
							ANALYTICS_EVENTS.GLOBAL_CATEGORY_PAGE.SECTION_VIEWED
						}
					/>
					<SpaceBlock space={3} />
				</Conditional>

				<LazyComponent>
					<DownloadSection />
				</LazyComponent>
				<LazyComponent>
					<WhyHeadoutStrip />
				</LazyComponent>
			</CategoryPageWrapper>
		</>
	);
};

const mapStateToProps = (state: any, ownProps: any) => {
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
	const city =
		cityCode && cityCode !== GLOBAL_CITY_CODE
			? getCityByCode(zState, cityCode)
			: null;
	const productListInfo = getProductListByCityCode(state, cityCode);
	let entityDetails, collectionIds, blogPosts;
	switch (pageType) {
		case FILTER_VIEW_PAGE_TYPE.CATEGORY:
			entityDetails = getCategoriesInfoById(state, categoryId, cityCode);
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
	const categoriesAndSubCategoriesInfoByCityCode =
		getCategoriesAndSubCategoriesInfo(state, {
			cityCode,
			lang,
			messages: ownProps.messages,
		});
	const categoriesAndSubCategoriesInfoWorldWide =
		getCategoriesAndSubCategoriesInfo(state, {
			lang,
			messages: ownProps.messages,
		});
	const categoryDetails = categoryId
		? getCategoriesInfoById(state, categoryId, cityCode)
		: null;
	const nearByCityCodes = zState.nearByCities?.[cityCode] ?? [];

	return {
		cityCode,
		location,
		city,
		entityDetails,
		categoryId,
		subCategoryId,
		lang,
		offset,
		limit,
		productListInfo,
		categoriesAndSubCategoriesInfoByCityCode,
		categoriesAndSubCategoriesInfoWorldWide,
		categoryDetails,
		collectionIds,
		blogPosts,
		cities: getZCitiesMap(zState),
		nearByCityCodes,
	};
};

const mapDispatchToProps = (dispatch: any, ownProps: any) => {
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
		// @ts-expect-error TS(7031): Binding element 'cityCode' implicitly has an 'any'... Remove this comment to see the full error message
		onFetchProductList({ cityCode, queryParams, nextPageUrl }) {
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

const GlobalCategoryPageWithCookies = withCookies(GlobalCategoryPageElements);

const selectGlobalCategoryPageZState = (state: TStoreState) => ({
	cities: getZCitiesMap(state),
	nearByCities: state.nearByCities,
	currentCityCode: getZCurrentCityCode(state),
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
		<GlobalCategoryPageWithCookies
			{...ownProps}
			{...stateProps}
			{...dispatchProps}
		/>
	);
};

export default ConnectedGlobalCategoryPage;
