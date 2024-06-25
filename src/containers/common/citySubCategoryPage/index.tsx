import { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import dynamic from 'next/dynamic';
import Link from 'next/link';

import CityCategoryAdditionalContentSections from 'Containers/common/cityCategoryPage/cityCategoryAdditionalContentSections';
import CityCategoryTopExperiences from 'Containers/common/cityCategoryPage/cityCategoryTopExperiences';
import { StyledCategoryBreadcrumbContainer } from 'Containers/common/cityCategoryPage/styles';
import type {
	TSubCategoryPageProps,
	TSubCategoryRatingsProps,
} from 'Containers/common/citySubCategoryPage/interface';
import {
	StyledCitySubCategoryPageWrapper,
	StyledSubCategoryBreadcrumbContainer,
	StyledSubCategoryRatingsContainer,
} from 'Containers/common/citySubCategoryPage/styles';

import BreadCrumb from 'Components/common/breadCrumb';
import { TCategoriesAndSubCategoriesInfoItem } from 'Components/common/categoriesAndSubCategories/interface';
import Conditional from 'Components/common/conditional';
import LH1 from 'Components/common/localizedTags/localizedHeading1';
import LP from 'Components/common/localizedTags/localizedParagraph';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import SubCategoryCarousel from 'Components/common/subCategoryCarousel';
import { SubCategoryCarouselTabVariant } from 'Components/common/subCategoryCarousel/interface';

import { StarSvg } from 'Assets/svg/feedPage';

import {
	sendVariableToDataLayer,
	trackEvent,
	trackPageView,
} from 'Utils/analytics';
import { checkIfTicketCategory, getCategoryUrl } from 'Utils/categoryUtils';
import { getBreadCrumbsForFilterViewPage } from 'Utils/collectionsUtils';
import { getDecodedUrlSlugs, truncateNumber } from 'Utils/gen';
import HelmetUtilities from 'Utils/helmetUtils';
import PlatformUtils from 'Utils/platformUtils';
import {
	getCategoriesInfoById,
	getCity,
	getCollectionCardIdsBySubcategoryId,
	getSubCategoriesInfoById,
	isBot as isBotFromStateUtils,
} from 'Utils/stateUtils';
import {
	getPageNumberFromPageSortingParams,
	hasUrlSortingParams,
} from 'Utils/urlUtils';

import type { TCategoryRatingsInfo } from 'ReduxTypes/categories';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	CATEGORY_TYPE,
	NEXT_NEW_PRODUCTS_PAGINATION,
	PAGE_TYPE,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

const PopularCollectionsSection = dynamic(
	() =>
		import(
			/* webpackChunkName: PopularCollectionsSection */ 'Components/common/popularCollectionsSection'
		),
);

const CitySubCategoryPage = ({
	pageSortingParams: pageSortingParamsProp,
	helmetFunctions,
	cityCode,
	subCategoryId,
	lang,
	pageType,
	categoryId,
	location,
	prismicLongFormContent,
}: TSubCategoryPageProps) => {
	const isDesktop = PlatformUtils.isDesktop();
	const [pageSortingParams, setPageSortingParams] = useState(
		pageSortingParamsProp,
	);

	const categoryDetails = useSelector(state =>
		getCategoriesInfoById(state, categoryId, cityCode),
	);
	const subCategoryDetails = useSelector(state =>
		getSubCategoriesInfoById(state, subCategoryId, cityCode),
	);
	const collectionCardIds = useSelector(
		state =>
			getCollectionCardIdsBySubcategoryId(state, subCategoryId) ?? [],
	);
	const isBot = useSelector(state => isBotFromStateUtils(state));
	const PRODUCT_LIST_LIMIT = isBot
		? 2 * NEXT_NEW_PRODUCTS_PAGINATION
		: isDesktop
		? 8
		: 4;

	const {
		cityCode: currentCityCode,
		displayName: cityDisplayName,
		id: cityId,
		urlSlugs,
	} = useSelector(state => getCity(state, cityCode));

	const inferredPageNo = getPageNumberFromPageSortingParams(
		pageSortingParams,
		PRODUCT_LIST_LIMIT,
	);

	const doesUrlContainsSortingParams = hasUrlSortingParams(pageSortingParams);

	const cityUrlSlugs = getDecodedUrlSlugs(urlSlugs);
	const categoryUrl = getCategoryUrl({
		category: categoryDetails,
		paramLang: lang,
	});
	let {
		urlSlugs: categoryUrlSlugs,
		displayName: categoryDisplayName,
		heading: categoryHeading,
		name: categoryName,
	} = categoryDetails ?? {};
	let {
		ratingsInfo: subCategoryRatingsInfo,
		heading: subCategoryHeading,
		name: subCategoryName,
		displayName: subCategoryDisplayName,
	} = subCategoryDetails ?? {};
	subCategoryDisplayName = subCategoryDisplayName || subCategoryHeading;
	categoryDisplayName = categoryDisplayName || categoryName;

	const isNoIndex = doesUrlContainsSortingParams
		? true
		: helmetFunctions?.isNoIndex;
	const isTicketCategory = checkIfTicketCategory(categoryDetails);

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
		name: subCategoryName,
		subCategoryDisplayName,
	});

	const { slices, lfcSuffixOverride, wrapInFAQSchema } =
		prismicLongFormContent || {};

	const sendPageViewEvent = () => {
		trackPageView({
			pageType: PAGE_TYPE.CATEGORY,
			[ANALYTICS_PROPERTIES.ENTITY_TYPE]: CATEGORY_TYPE.SUB_CATEGORY,
		});
		sendVariableToDataLayer({
			name: ANALYTICS_PROPERTIES.PAGE_TYPE,
			value: PAGE_TYPE.SUB_CATEGORY,
		});
	};

	const handleSubCategoryCarouselTabClick = (
		selectedSubCategory: TCategoriesAndSubCategoriesInfoItem,
		tabIndex: number,
	) => {
		const { name } = selectedSubCategory;
		trackEvent({
			eventName: ANALYTICS_EVENTS.CATEGORY_SUBCATEGORY_PAGE.TAB_CLICKED,
			[ANALYTICS_PROPERTIES.TAB_NAME]: name,
			[ANALYTICS_PROPERTIES.RANKING]: tabIndex,
		});
	};

	useEffect(() => {
		sendPageViewEvent();
	}, []);

	return (
		<StyledCitySubCategoryPageWrapper
			$isTicketCategory={isTicketCategory}
			$isPopularCollectionsHidden={collectionCardIds.length <= 2}
		>
			<HelmetUtilities
				{...helmetFunctions}
				pageSortingParams={pageSortingParams}
				pageNo={inferredPageNo}
				isNoIndex={isNoIndex}
				isNoIndexFollow={doesUrlContainsSortingParams}
			/>
			<div className='page-header-wrapper'>
				<Conditional if={isDesktop}>
					<StyledSubCategoryBreadcrumbContainer>
						<BreadCrumb linkTexts={linkTexts} linkUrls={linkUrls} />
					</StyledSubCategoryBreadcrumbContainer>
				</Conditional>
				<Conditional
					if={
						subCategoryRatingsInfo?.showRatings &&
						(isDesktop || !isTicketCategory)
					}
				>
					<SubCategoryRatings
						ratingsInfo={subCategoryRatingsInfo!}
						isTicketCategory={isTicketCategory}
					/>
				</Conditional>
				<Conditional if={!isDesktop && isTicketCategory}>
					<Link href={categoryUrl!} passHref>
						<a className='category-link-tag'>
							<LP className='category-link-tag-text'>
								{categoryDisplayName}
							</LP>
						</a>
					</Link>
				</Conditional>
				<LH1 className='page-heading'>{subCategoryHeading}</LH1>
				<Conditional
					if={
						subCategoryRatingsInfo?.showRatings &&
						!isDesktop &&
						isTicketCategory
					}
				>
					<SubCategoryRatings
						ratingsInfo={subCategoryRatingsInfo!}
						isTicketCategory={isTicketCategory}
					/>
				</Conditional>
			</div>
			<SubCategoryCarousel
				lang={lang}
				cityCode={cityCode}
				selectedCategoryId={Number(categoryId)}
				subCategoryId={Number(subCategoryId)}
				subCategoryCarousel
				variant={SubCategoryCarouselTabVariant.UNDERLINED}
				scrollAllInView
				isSubCategoryPage
				autoScrollToActiveTab
				isOnTicketedSubCategoryPage={isTicketCategory}
				categoryUrlSlugs={categoryUrlSlugs}
				onTabClick={handleSubCategoryCarouselTabClick}
			/>
			<div className='page-content-wrapper'>
				<Conditional if={collectionCardIds.length >= 2}>
					<div className='popular-collections-section'>
						<PopularCollectionsSection
							subcategoryId={Number(subCategoryId)}
						/>
					</div>
				</Conditional>
				<div className='top-experiences-wrapper'>
					<CityCategoryTopExperiences
						cityCode={currentCityCode}
						categoryId={categoryId}
						location={location}
						pageSortingParams={pageSortingParams}
						setPageSortingParams={setPageSortingParams}
						isDesktop={isDesktop}
						cityDisplayName={cityDisplayName}
						productListLimit={PRODUCT_LIST_LIMIT}
						subCategoryId={subCategoryId}
						isSubCategoryPage
					/>
				</div>

				<CityCategoryAdditionalContentSections
					categoryId={Number(categoryId)}
					subCategoryId={Number(subCategoryId)}
					cityCode={cityCode}
					lang={lang}
					entityDisplayName={categoryDisplayName}
					slices={slices}
					lfcSuffixOverride={lfcSuffixOverride}
					wrapInFAQSchema={wrapInFAQSchema}
					pageType={pageType}
					isDesktop={isDesktop}
				/>

				<Conditional if={!isDesktop}>
					<StyledCategoryBreadcrumbContainer>
						<BreadCrumb linkTexts={linkTexts} linkUrls={linkUrls} />
					</StyledCategoryBreadcrumbContainer>
				</Conditional>
			</div>
		</StyledCitySubCategoryPageWrapper>
	);
};

const SubCategoryRatings = ({
	ratingsInfo,
	isTicketCategory,
}: TSubCategoryRatingsProps) => {
	const { averageRating, ratingsCount } = ratingsInfo;
	return (
		<StyledSubCategoryRatingsContainer $isTicketCategory={isTicketCategory}>
			<div className='star-icon-container'>
				<StarSvg width={16} height={16} role='img' aria-hidden='true' />
			</div>
			<LSpan className='average-rating' aria-hidden='true'>
				{averageRating.toPrecision(2)}
			</LSpan>
			<LSpan className='ratings-count' aria-hidden='true'>
				({truncateNumber(ratingsCount).toLowerCase()}{' '}
				{strings.REVIEWS.plural.toLowerCase()})
			</LSpan>
		</StyledSubCategoryRatingsContainer>
	);
};

export default CitySubCategoryPage;
