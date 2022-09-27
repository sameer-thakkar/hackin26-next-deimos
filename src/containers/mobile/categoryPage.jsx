/* Node Dependencies */
import React, { useEffect, useMemo } from 'react';
import { connect } from 'react-redux';
import withCookies from 'HOC/withCookies';
import classNames from 'classnames';
import styled, { createGlobalStyle } from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';
import dynamic from 'next/dynamic';

/* Components/Containers */
import withAmp from 'HOC/withAmp';
import ThingsToDoSection from 'Components/common/thingsToDoSection';
import FloatingButton from 'Components/common/floatingButton';
import PopUpSlide from 'Components/mobile/popUpSlide';
import LH1 from 'Components/common/localizedTags/localizedHeading1';
import LP from 'Components/common/localizedTags/localizedParagraph';
import LH2 from 'Components/common/localizedTags/localizedHeading2';
import SubCategoryCarousel from 'Components/mobile/subCategoryCarousel';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import Conditional from 'Components/common/conditional';
import ProductCardGrid from 'Components/common/productCardGrid';
import BreadCrumb from 'Components/common/breadCrumb';
import DownloadSection from 'Components/mobile/downloadSection';
import WhyHeadoutStrip from 'Components/mobile/whyHeadoutStrip';
const LongFormContent = dynamic(() =>
	import('Components/common/longFormContent'),
);
import {
	CategoriesGridSection,
	CategoryBlock,
	HeadingSection,
} from 'Containers/mobile/categoriesPage';
import SortOrders from 'Components/mobile/sortOrders';
import TopAttractionCarousel from 'Components/mobile/topAttractionCarousel';
import BlogsSection from 'Components/common/blogsSection';
const HorizontalCityCardList = dynamic(() =>
	import('Components/mobile/horizontalCityCardList'),
);

/* Constants */
import {
	CATEGORY_TYPE,
	FILTER_VIEW_PAGE_TYPE,
	GLOBAL_CITY_CODE,
	NEXT_NEW_PRODUCTS_PAGINATION,
	PAGE_TYPE,
	QUERY_PARAM,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

/* Redux Store / Actions */
import {
	fetchProductList,
	fetchProductListByCategoryId,
	fetchProductListBySubCategoryId,
} from 'Thunks/productList';
import { fetchBlogPosts } from 'Thunks/blogs';

/* Utilities */
import { getProductListDetails } from 'Utils/categoryUtils';
import {
	getFilters,
	getStringifiedQueryFromObject,
	getUrlWithBase,
	removePageQuery,
	replacePageQuery,
} from 'Utils/urlUtils';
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
import { trackEvent, trackPageView } from 'Utils/analytics';
import HelmetUtilities from 'Utils/helmetUtils';
import {
	getBreadCrumbsForFilterViewPage,
	getCategoriesAndSubCategoriesInfo,
	getCategoryUrlAsPath,
} from 'Utils/collectionsUtils';
import { getStructuredFilters } from 'Utils/productUtils';
import { isBlogSupportedLang } from 'Utils/gen';

/* Assets */
import { ChevronDownSvg } from 'Assets/svg/desktop/chevronDown';
import { NotfoundSvg } from 'Assets/svg/alert';
import { CrossSvg } from 'Assets/svg/crossIcon';
import { SortIconSvg } from 'Assets/svg/sortIcon';

/* Typography */
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';

/* Styled Components */
const GlobalStyle = createGlobalStyle`
  body {
    overflow: ${({ showModal }) => (showModal ? 'hidden' : 'visible')};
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
		height: fit-content;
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
	}

	&.is-amp {
		font-size: 10px;
		a {
			text-decoration: none;
		}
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
		margin-top: ${({ hasCollections }) => (hasCollections ? 0 : '3.2rem')};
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
	isAmp,
	prismicLongFormContent,
	collectionIds,
	blogPosts,
	onFetchBlogPosts,
	nearByCityCodes,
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
				parseInt(queryObject.get(QUERY_PARAM.LIMIT)) /
				NEXT_NEW_PRODUCTS_PAGINATION;
			return pageNo ? pageNo : null;
		} catch (e) {
			return null;
		}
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

	const sendAnalyticsEvent = filters => {
		const structuredFilters = getStructuredFilters(filters);
		trackEvent({
			eventName: 'Category Sorted',
			...structuredFilters,
		});
	};

	const onSortFiltersChanged = (sortType, sortOrder) => {
		let newFilters = { ...filters };
		if (!sortType || !sortOrder) {
			delete newFilters['sort-order'];
			delete newFilters['sort-type'];
		}
		newFilters = {
			...newFilters,
			'sort-type': sortType,
			'sort-order': sortOrder,
		};
		if (!sortOrder) delete newFilters['sort-order'];
		if (!sortType) delete newFilters['sort-type'];
		applyFilter(newFilters);
	};

	const applyFilter = newFilters => {
		setFilters(newFilters);
		const newQueryObj = Object.assign({}, newFilters);
		const newQuery = getStringifiedQueryFromObject(newQueryObj);
		setPageSortingParams(newQuery);
		sendAnalyticsEvent(newFilters);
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
		urlSlugs: entityUrlSlugs,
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
		const { displayName, cityCode: currentCityCode, urlSlugs, id } = city;
		regionName = displayName;
		cityDisplayName = displayName;
		cityCode = currentCityCode;
		cityUrlSlugs = urlSlugs;
		cityId = id;
	}
	const {
		isLoading,
		nextPageUrl,
		productIds,
		nextOffset,
		totalItems,
		totalExperiencesWithoutFilters,
	} = getProductListDetails(productListInfo, pageSortingParams);
	const doesCategoryHaveProducts = !isLoading && productIds.length > 0;
	const categoriesGridByCityCode =
		cityCode &&
		cityCode !== GLOBAL_CITY_CODE &&
		categoriesAndSubCategoriesInfoByCityCode.map(
			categoryAndSubCategoryInfo => {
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
		categoryAndSubCategoryInfo => {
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
	const categoryPageWrapperClass = classNames({
		'is-amp': isAmp,
		'tourlist-wrapper': true,
	});
	const categoryUrlWithFiltersOpen =
		pageType === FILTER_VIEW_PAGE_TYPE.TOUR_LIST_PAGE
			? ''
			: `${getUrlWithBase(
					getCategoryUrlAsPath({
						urlSlugs: entityUrlSlugs,
						lang,
						isAmp: false,
					}),
			  )}?${QUERY_PARAM.OPEN_FILTER_TRAY}=1`;
	const categoryUrlWithCategoriesOpen =
		pageType === FILTER_VIEW_PAGE_TYPE.TOUR_LIST_PAGE
			? ''
			: `${getUrlWithBase(
					getCategoryUrlAsPath({
						urlSlugs: entityUrlSlugs,
						lang,
						isAmp: false,
					}),
			  )}?${QUERY_PARAM.OPEN_CATEGORIES_TRAY}=1`;
	const { slices, lfcSuffixOverride, wrapInFAQSchema } =
		prismicLongFormContent || {};

	useEffect(() => {
		if (cityCode && cityCode !== GLOBAL_CITY_CODE) {
			onFetchBlogPosts({ categoryId, subCategoryId, cityCode });
		}
	}, [categoryId, cityCode, onFetchBlogPosts, subCategoryId]);

	const showNearbyCities =
		nearByCityCodes?.length &&
		city &&
		pageType !== FILTER_VIEW_PAGE_TYPE.TOUR_LIST_PAGE;
	const isNoIndex = inferredPageNo ? true : helmetFunctions?.isNoIndex;

	return (
		<>
			<CategoryPageWrapper
				className={categoryPageWrapperClass}
				hasCollections={collectionIds?.length >= 3}
			>
				<GlobalStyle
					showModal={isCategoryModalOpen || isFilterModalOpen}
				/>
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
				<CategoryNameContainer
					onClick={isAmp ? null : onShowCategoriesModalClick}
					on={
						isAmp
							? `tap:AMP.navigateTo(url="${categoryUrlWithCategoriesOpen}")`
							: null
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
				<PopUpSlide
					visible={isCategoryModalOpen}
					isCategoriesModal
					onClose={onHideCategoriesModalClick}
				>
					<CategoryModalContent>
						<CategoryHeadingSection>
							<HeadingSection className={'modal-heading-section'}>
								<LH2 className={'name'}>
									{cityCode && cityCode !== GLOBAL_CITY_CODE
										? strings.formatString(
												strings.CATEGORY_PAGE
													.CATEGORIES_CITY,
												cityDisplayName,
										  )
										: strings.CATEGORY_PAGE
												.CATEGORIES_GLOBAL}
								</LH2>
							</HeadingSection>
							<CrossSvg onClick={onHideCategoriesModalClick} />
						</CategoryHeadingSection>
						<Divider />
						<CategoriesGridSection>
							{cityCode && cityCode !== GLOBAL_CITY_CODE
								? categoriesGridByCityCode
								: categoriesGridWorldWide}
						</CategoriesGridSection>
					</CategoryModalContent>
				</PopUpSlide>
				<Conditional
					if={pageType !== FILTER_VIEW_PAGE_TYPE.TOUR_LIST_PAGE}
				>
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
				<Conditional
					if={pageType !== FILTER_VIEW_PAGE_TYPE.TOUR_LIST_PAGE}
				>
					<LH1 className='top-experiences-heading'>
						{strings.COLLECTIONS_PAGE.TOP_EXPERIENCES}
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
							/>
							<Divider />
						</>
					)}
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
				</Conditional>
				<Conditional if={totalExperiencesWithoutFilters > 0}>
					<FloatingButton
						clickCallback={onFilterFabClick}
						ampClickUrl={categoryUrlWithFiltersOpen}
						className={'filters-section-container'}
					>
						<LSpan className={'filters-text'}>
							{strings.CPF_SORT_BY}
						</LSpan>
						<SortIconSvg className='sort-icon' />
					</FloatingButton>
				</Conditional>
				<PopUpSlide
					visible={isFilterModalOpen}
					onClose={onFilterClose}
					isFiltersModal
				>
					<CategoryModalContent>
						<CategoryHeadingSection>
							<HeadingSection className={'modal-heading-section'}>
								<LH2 className={'name'}>
									{strings.CPF_SORT_BY}
								</LH2>
							</HeadingSection>
							<CrossSvg onClick={onFilterClose} />
						</CategoryHeadingSection>
						<Divider />
						<SortOrders
							onChange={onSortFiltersChanged}
							filters={filters}
						/>
					</CategoryModalContent>
				</PopUpSlide>
				<DownloadSection />
				<WhyHeadoutStrip />
			</CategoryPageWrapper>
		</>
	);
};

const mapStateToProps = (state, ownProps) => {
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

const mapDispatchToProps = (dispatch, ownProps) => {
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

const CategoryPage = connectCategoryPage(
	withCookies(withAmp(CategoryPageElements)),
);

export default CategoryPage;
