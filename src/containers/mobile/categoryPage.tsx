import React, { useEffect, useMemo } from 'react';
import { connect } from 'react-redux';
import dynamic from 'next/dynamic';
import classNames from 'classnames';
import styled, { createGlobalStyle } from 'styled-components';

import { getFontDetailsByLabel } from '@headout/aer';

import withCookies from 'HOC/withCookies';

import {
	CategoriesGridSection,
	CategoryBlock,
	HeadingSection,
} from 'Containers/mobile/categoriesPage';

import BreadCrumb from 'Components/common/breadCrumb';
import Conditional from 'Components/common/conditional';
import LazyComponent from 'Components/common/lazyComponent';
import LH1 from 'Components/common/localizedTags/localizedHeading1';
import LH2 from 'Components/common/localizedTags/localizedHeading2';
import LP from 'Components/common/localizedTags/localizedParagraph';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import SortOrders from 'Components/mobile/sortOrders';

import { NotfoundSvg } from 'Assets/svg/alert/NotfoundSvg';
import { CrossSvg } from 'Assets/svg/crossIcon';
import { ChevronDownSvg } from 'Assets/svg/desktop/chevronDown';
import { SortIconSvg } from 'Assets/svg/sortIcon';

import { trackEvent, trackPageView } from 'Utils/analytics';
import {
	getProductListCatSubcatId,
	getProductListDetails,
} from 'Utils/categoryUtils';
import {
	getBreadCrumbsForFilterViewPage,
	getCategoriesAndSubCategoriesInfo,
} from 'Utils/collectionsUtils';
import {
	createSanitisedIdentifer,
	getDecodedUrlSlugs,
	isBlogSupportedLang,
	onEnterKeyPress,
} from 'Utils/gen';
import HelmetUtilities from 'Utils/helmetUtils';
import { getStructuredFilters } from 'Utils/productUtils';
import {
	getBlogsByCategoryId,
	getBlogsBySubCategoryId,
	getCategoriesInfoById,
	getCitiesMap,
	getCity,
	getCollectionCardIdsByCategoryId,
	getCollectionCardIdsBySubcategoryId,
	getNearByCityCodes,
	getProductListByCityCode,
	getSubCategoriesInfoById,
} from 'Utils/stateUtils';
import {
	getFilters,
	getStringifiedQueryFromObject,
	removePageQuery,
	replacePageQuery,
} from 'Utils/urlUtils';

/* Redux Store / Actions */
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

const ProductCardGrid = dynamic(
	() => import('Components/common/productCardGrid'),
);
const TopAttractionCarousel = dynamic(
	() => import('Components/mobile/topAttractionCarousel'),
);
const FloatingButton = dynamic(
	() => import('Components/common/floatingButton'),
);
const BlogsSection = dynamic(() => import('Components/common/blogsSection'));
const HorizontalCityCardList = dynamic(
	() => import('Components/mobile/horizontalCityCardList'),
);
const LongFormContent = dynamic(
	() => import('Components/common/longFormContent'),
);
const PopUpSlide = dynamic(() => import('Components/mobile/popUpSlide'));
const ThingsToDoSection = dynamic(
	() => import('Components/common/thingsToDoSection'),
);
const DownloadSection = dynamic(
	() => import('Components/mobile/downloadSection'),
);
const SubCategoryCarousel = dynamic(
	() => import('Components/mobile/subCategoryCarousel'),
);
const WhyHeadoutStrip = dynamic(
	() => import('Components/mobile/whyHeadoutStrip'),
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
	.filters-section-container {
		height: 3.6em;
		display: flex;
		justify-content: center;
		align-items: center;
		background: ${colors.WHITE};
		box-shadow: 0 1em 2em rgba(0, 0, 0, 0.2);
		border-radius: 0.6em;
		z-index: 1;
		padding: 0 1.2em;

		.filters-text {
			color: ${colors.GREY['44']};
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE_HEAVY)};
		}

		.sort-icon {
			margin: 0.3em 0 0 0.6em;
			width: 1.2em;
			height: 1.2em;
		}
	}

	.modal-categories-selection {
		position: absolute;
		bottom: 0;
		padding: 0;
		margin-top: 0;
		border-top-left-radius: 1em;
		border-top-right-radius: 1em;
	}

	.modal-filters-selection {
		border-top-left-radius: 1em;
		border-top-right-radius: 1em;
		height: auto;
		position: fixed;
		bottom: 0;
		margin-top: 0;
		padding: 0 0 2rem;

		.sort-orders {
			padding: 0 2.4rem;
			margin-top: 1.2rem;
		}
	}

	.mobile-list-wrapper {
		margin-top: 1.2em;
	}

	.mobile-grid-wrapper {
		flex-direction: column;
		padding: 0 1.6em;
		align-items: center;
		overflow-x: hidden;
	}

	.loader-button-container {
		margin: auto;
	}

	.product-list-wrapper {
		margin-bottom: 3.2rem;
	}

	.top-experiences-heading {
		margin-left: 2.4rem;
		color: ${colors.GREY_DS.G2};
		margin-top: ${({
			// @ts-expect-error TS(2339): Property 'hasCollections' does not exist on type '... Remove this comment to see the full error message
			hasCollections,
		}) => (hasCollections ? 0 : '3.2rem')};
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};
	}
`;

const CategoryNameContainer = styled.div`
	display: flex;
	margin: 3.2rem 2.4rem 2.4rem;
	justify-content: flex-start;
	align-items: center;
	outline: none;

	.category-name {
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
	}

	svg {
		width: 1.6rem;
		height: 1.6rem;
		margin-left: 0.8em;

		path {
			stroke: ${colors.GREY['44']};
		}
	}
`;

const TopAttractionsWrapper = styled.div`
	margin-top: 3.2rem;

	.top-attractions-heading {
		margin: 0 0 2.4rem 2.4rem;
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};
	}
`;

const ResultsDataAndCityName = styled.div`
	display: flex;
	margin: 3.2rem 2.4rem 0;
	justify-content: space-between;
	align-items: flex-end;
	.city-name {
		color: ${colors.GREY['66']};
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
	}
	.numbers-info {
		color: ${colors.GREY['66']};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
	}
`;

const ProductsNotFoundContainer = styled.div`
	display: flex;
	flex-direction: column;
	justify-content: center;
	align-items: center;
	margin: 2.4em 0;
	svg {
		width: 24em;
		height: 24em;
	}
	p.no-results-text {
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
	}
`;

const CategoryModalContent = styled.div`
	display: flex;
	flex-direction: column;
	margin-bottom: 1.2em;
	.modal-heading-section {
		margin: 0;
	}
`;

const CategoryHeadingSection = styled.div`
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin: 1.6rem 2.4rem;

	svg {
		width: 1.6em;
		height: 1.6em;
		path {
			stroke: ${colors.GREY['44']};
		}
	}
`;

const Divider = styled.div`
	width: calc(100vw - 4.8rem);
	height: 1px;
	background: ${colors.GREY['E2']};
	margin: auto;
`;

const BreadCrumbContainer = styled.div`
	margin: 0.8rem 0 0;

	.bread-crumb-wrapper {
		padding: 0 2.4rem;
	}
`;

const FeedSectionContainer = styled.div`
	margin: 4.8rem 0;
	position: relative;

	> .view-all .nearby-cities-see-all {
		top: 0.4rem;
	}
`;

const FeedSectionHeader = styled.div`
	margin: 0 2.4rem 2.4rem;
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
`;

const CategoryPageElements = ({
	// @ts-expect-error TS(7031): Binding element 'categoryId' implicitly has an 'an... Remove this comment to see the full error message
	categoryId,
	// @ts-expect-error TS(7031): Binding element 'pageType' implicitly has an 'any'... Remove this comment to see the full error message
	pageType,
	// @ts-expect-error TS(7031): Binding element 'lang' implicitly has an 'any' typ... Remove this comment to see the full error message
	lang,
	// @ts-expect-error TS(7031): Binding element 'city' implicitly has an 'any' typ... Remove this comment to see the full error message
	city,
	// @ts-expect-error TS(7031): Binding element 'helmetFunctions' implicitly has a... Remove this comment to see the full error message
	helmetFunctions,
	// @ts-expect-error TS(7031): Binding element 'location' implicitly has an 'any'... Remove this comment to see the full error message
	location,
	// @ts-expect-error TS(7031): Binding element 'productListInfo' implicitly has a... Remove this comment to see the full error message
	productListInfo,
	// @ts-expect-error TS(7031): Binding element 'onFetchProductList' implicitly ha... Remove this comment to see the full error message
	onFetchProductList,
	// @ts-expect-error TS(7031): Binding element 'entityDetails' implicitly has an ... Remove this comment to see the full error message
	entityDetails,
	// @ts-expect-error TS(7031): Binding element 'categoriesAndSubCategoriesInfoByC... Remove this comment to see the full error message
	categoriesAndSubCategoriesInfoByCityCode,
	// @ts-expect-error TS(7031): Binding element 'categoriesAndSubCategoriesInfoWor... Remove this comment to see the full error message
	categoriesAndSubCategoriesInfoWorldWide,
	// @ts-expect-error TS(7031): Binding element 'isSubCategoryPage' implicitly has... Remove this comment to see the full error message
	isSubCategoryPage,
	// @ts-expect-error TS(7031): Binding element 'subCategoryId' implicitly has an ... Remove this comment to see the full error message
	subCategoryId,
	// @ts-expect-error TS(7031): Binding element 'categoryDetails' implicitly has a... Remove this comment to see the full error message
	categoryDetails,
	// @ts-expect-error TS(7031): Binding element 'prismicLongFormContent' implicitl... Remove this comment to see the full error message
	prismicLongFormContent,
	// @ts-expect-error TS(7031): Binding element 'collectionIds' implicitly has an ... Remove this comment to see the full error message
	collectionIds,
	// @ts-expect-error TS(7031): Binding element 'blogPosts' implicitly has an 'any... Remove this comment to see the full error message
	blogPosts,
	// @ts-expect-error TS(7031): Binding element 'nearByCityCodes' implicitly has a... Remove this comment to see the full error message
	nearByCityCodes,
	// @ts-expect-error TS(7031): Binding element 'citiesMap' implicitly has an 'any... Remove this comment to see the full error message
	citiesMap,
	...props
}) => {
	const [filters, setFilters] = React.useState(getFilters(location) || {});
	const [isFilterModalOpen, toggleFilterModal] = React.useState(
		props?.query?.[QUERY_PARAM.OPEN_FILTER_TRAY],
	);
	const [isCategoryModalOpen, toggleCategoriesModal] = React.useState(
		props?.query?.[QUERY_PARAM.OPEN_CATEGORIES_TRAY],
	);
	const [pageSortingParams, setPageSortingParams] = React.useState(
		props.pageSortingParams,
	);

	useEffect(() => {
		sendPageViewEvent();
	}, []);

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
					? CATEGORY_TYPE.CATEGORY
					: CATEGORY_TYPE.SUB_CATEGORY,
			'Category Id': categoryId,
		});
	};

	const sendAnalyticsEvent = (filters: any) => {
		const structuredFilters = getStructuredFilters(filters);
		trackEvent({
			eventName: 'Category Sorted',
			...structuredFilters,
		});
	};

	const onSortFiltersChanged = (sortType: any, sortOrder: any) => {
		let newFilters = { ...filters };
		if (!sortType || !sortOrder) {
			// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
			delete newFilters['sort-order'];
			// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
			delete newFilters['sort-type'];
		}
		newFilters = {
			...newFilters,
			'sort-type': sortType,
			'sort-order': sortOrder,
		};
		// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
		if (!sortOrder) delete newFilters['sort-order'];
		// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
		if (!sortType) delete newFilters['sort-type'];
		applyFilter(newFilters);
	};

	const applyFilter = (newFilters: any) => {
		setFilters(newFilters);
		const newQueryObj = Object.assign({}, newFilters);
		const newQuery = getStringifiedQueryFromObject(newQueryObj);
		setPageSortingParams(newQuery);
		sendAnalyticsEvent(newFilters);
		// @ts-expect-error TS(2554): Expected 3 arguments, but got 2.
		replacePageQuery(newQueryObj, false);
		onFetchProductList({
			cityCode,
			queryParams: newQuery,
			nextPageUrl: null,
		});
		onFilterClose();
	};

	const onFilterFabClick = () => {
		toggleFilterModal(true);
	};

	const onFilterClose = () => {
		toggleFilterModal(false);
		removePageQuery(QUERY_PARAM.OPEN_FILTER_TRAY);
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
	let regionName = strings.CATEGORY_PAGE.WORLDWIDE;
	let cityUrlSlugs;
	let cityId;
	if (city) {
		const { displayName, cityCode: currentCityCode, id } = city;
		regionName = displayName;
		cityDisplayName = displayName;
		cityCode = currentCityCode;
		cityUrlSlugs = getDecodedUrlSlugs(city.urlSlugs);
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
							<LSpan className={'category-name'}>{name}</LSpan>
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
						<LSpan className={'category-name'}>{name}</LSpan>
					</CategoryBlock>
				)
			);
		},
	);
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
	const categoryPageWrapperClass = classNames({
		'tourlist-wrapper': true,
	});
	const { slices, lfcSuffixOverride, wrapInFAQSchema } =
		prismicLongFormContent || {};

	const showNearbyCities =
		nearByCityCodes?.length &&
		city &&
		pageType !== FILTER_VIEW_PAGE_TYPE.TOUR_LIST_PAGE;
	const isNoIndex = doesUrlContainsSortingParams
		? true
		: helmetFunctions?.isNoIndex;

	return (
		<>
			<CategoryPageWrapper
				className={categoryPageWrapperClass}
				// @ts-expect-error TS(2769): No overload matches this call.
				hasCollections={collectionIds?.length >= 3}
			>
				<GlobalStyle
					// @ts-expect-error TS(2322): Type '{ showModal: any; }' is not assignable to ty... Remove this comment to see the full error message
					showModal={isCategoryModalOpen || isFilterModalOpen}
				/>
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
					<LH1 className={'category-name'}>
						{heading
							? heading
							: strings.formatString(
									strings.CTP_CFP_TOP_EXP_IN_CITY.title,
									cityDisplayName,
							  )}
					</LH1>
					<ChevronDownSvg />
				</CategoryNameContainer>
				<LazyComponent>
					<PopUpSlide
						visible={isCategoryModalOpen}
						isCategoriesModal
						onClose={onHideCategoriesModalClick}
					>
						<CategoryModalContent>
							<CategoryHeadingSection>
								<HeadingSection
									className={'modal-heading-section'}
								>
									<LH2 className={'name'}>
										{cityCode &&
										cityCode !== GLOBAL_CITY_CODE
											? strings.formatString(
													strings.CATEGORY_PAGE
														.CATEGORIES_CITY,
													cityDisplayName,
											  )
											: strings.CATEGORY_PAGE
													.CATEGORIES_GLOBAL}
									</LH2>
								</HeadingSection>
								<CrossSvg
									onClick={onHideCategoriesModalClick}
								/>
							</CategoryHeadingSection>
							<Divider />
							<CategoriesGridSection>
								{cityCode && cityCode !== GLOBAL_CITY_CODE
									? categoriesGridByCityCode
									: categoriesGridWorldWide}
							</CategoriesGridSection>
						</CategoryModalContent>
					</PopUpSlide>
				</LazyComponent>

				<Conditional
					if={pageType !== FILTER_VIEW_PAGE_TYPE.TOUR_LIST_PAGE}
				>
					<LazyComponent>
						<SubCategoryCarousel
							lang={lang}
							cityCode={cityCode}
							selectedCategoryId={Number(categoryId)}
							subCategoryCarousel
							isSubCategoryPage={isSubCategoryPage}
							subCategoryId={subCategoryId}
						/>
					</LazyComponent>
				</Conditional>

				<Conditional if={collectionIds?.length >= 3}>
					<LazyComponent>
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
					</LazyComponent>
				</Conditional>

				<Conditional
					if={pageType !== FILTER_VIEW_PAGE_TYPE.TOUR_LIST_PAGE}
				>
					<LH1 className='top-experiences-heading'>
						{cityDisplayName
							? strings.formatString(
									strings.CTP_CFP_TOP_EXP_IN_CITY.title,
									cityDisplayName,
							  )
							: strings.COLLECTIONS_PAGE.TOP_EXPERIENCES}
					</LH1>
				</Conditional>
				<ResultsDataAndCityName>
					<LSpan className='city-name'>{regionName}</LSpan>

					<Conditional if={!isLoading}>
						<LSpan className='numbers-info'>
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
						</LSpan>
					</Conditional>
				</ResultsDataAndCityName>
				<div className='feed-container'>
					{!doesCategoryHaveProducts && !isLoading ? (
						<ProductsNotFoundContainer>
							<NotfoundSvg />
							<LP className={'no-results-text'}>
								{strings.CATEGORY_PAGE.NO_RESULTS_FOUND}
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
								categoryId={categoryId}
								showShowMore={!!nextOffset}
								showMoreClickCallback={onFetchProductList}
								totalItems={totalItems}
								setPageSortingParams={setPageSortingParams}
								isMobile
								isFilterPage
								eagerLoadFirstImage
								productIdentifier={createSanitisedIdentifer(
									`${strings.COLLECTIONS_PAGE.TOP_EXPERIENCES}-${entityDetails.id}`,
								)}
							/>
							<Divider />
						</>
					)}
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
						isMobile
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
							<FeedSectionHeader>
								{strings.NEARBY_CITIES_TO_EXPLORE}
							</FeedSectionHeader>
							<HorizontalCityCardList
								paramLang={lang}
								cityCodes={nearByCityCodes}
								citiesMap={citiesMap}
								isNearbyCities
								showViewAll
								showChevron
							/>
						</FeedSectionContainer>
					</LazyComponent>
				</Conditional>

				<Conditional if={totalItems > 1}>
					<FloatingButton
						clickCallback={onFilterFabClick}
						className={'filters-section-container'}
					>
						<LSpan className={'filters-text'}>
							{strings.CPF_SORT_BY}
						</LSpan>
						<SortIconSvg className='sort-icon' />
					</FloatingButton>
				</Conditional>
				<Conditional if={isFilterModalOpen}>
					<PopUpSlide
						visible={isFilterModalOpen}
						onClose={onFilterClose}
						isFiltersModal
					>
						<CategoryModalContent>
							<CategoryHeadingSection>
								<HeadingSection
									className={'modal-heading-section'}
								>
									<LH2 className={'name'}>
										{strings.CPF_SORT_BY}
									</LH2>
								</HeadingSection>
								<CrossSvg onClick={onFilterClose} />
							</CategoryHeadingSection>
							<Divider />
							<SortOrders
								// @ts-expect-error TS(2322): Type '{ onChange: (sortType: any, sortOrder: any) ... Remove this comment to see the full error message
								onChange={onSortFiltersChanged}
								filters={filters}
							/>
						</CategoryModalContent>
					</PopUpSlide>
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
	const { location, cityCode, query, categoryId, subCategoryId, pageType } =
		ownProps;
	const { offset, limit, lang } = query;
	const city =
		cityCode && cityCode !== GLOBAL_CITY_CODE
			? getCity(state, cityCode)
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
				displayName: strings.CATEGORY_PAGE.ALL_CATEGORIES,
			};
			blogPosts = [];
			break;
	}
	const categoriesAndSubCategoriesInfoByCityCode =
		getCategoriesAndSubCategoriesInfo(state, {
			cityCode,
			lang,
		});
	const categoriesAndSubCategoriesInfoWorldWide =
		getCategoriesAndSubCategoriesInfo(state, { lang });
	const categoryDetails = categoryId
		? getCategoriesInfoById(state, categoryId, cityCode)
		: null;
	const citiesMap = getCitiesMap(state);
	const nearByCityCodes = getNearByCityCodes(state);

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
		citiesMap,
		nearByCityCodes,
	};
};

const mapDispatchToProps = (dispatch: any, ownProps: any) => {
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
		// @ts-expect-error TS(7031): Binding element 'cityCode' implicitly has an 'any'... Remove this comment to see the full error message
		onFetchProductList({ cityCode, queryParams, nextPageUrl }) {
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

const CategoryPage = connectCategoryPage(withCookies(CategoryPageElements));

export default CategoryPage;
