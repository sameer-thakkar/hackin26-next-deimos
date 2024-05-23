import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import dynamic from 'next/dynamic';
import SubCategoryCarousel from 'src/components/common/subCategoryCarousel';

import CityCategoryAdditionalContentSections from 'Containers/common/cityCategoryPage/cityCategoryAdditionalContentSections';
import CityCategoryTopExperiences from 'Containers/common/cityCategoryPage/cityCategoryTopExperiences';
import type {
	TCategoryPageProps,
	TCategoryRatingsProps,
} from 'Containers/common/cityCategoryPage/interface';
import {
	StyledCategoryBreadcrumbContainer,
	StyledCategoryPageWrapper,
	StyledCategoryRatingsContainer,
} from 'Containers/common/cityCategoryPage/styles';

import BreadCrumb from 'Components/common/breadCrumb';
import type { TCategoriesAndSubCategoriesInfoItem } from 'Components/common/categoriesAndSubCategories/interface';
import Conditional from 'Components/common/conditional';
import LH1 from 'Components/common/localizedTags/localizedHeading1';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { SubCategoryCarouselTabVariant } from 'Components/common/subCategoryCarousel/interface';

import { StarSvg } from 'Assets/svg/feedPage';

import { trackEvent, trackPageView } from 'Utils/analytics';
import { checkIfTicketCategory } from 'Utils/categoryUtils';
import { getBreadCrumbsForFilterViewPage } from 'Utils/collectionsUtils';
import { getDecodedUrlSlugs, truncateNumber } from 'Utils/gen';
import HelmetUtilities from 'Utils/helmetUtils';
import PlatformUtils from 'Utils/platformUtils';
import {
	getCategoriesInfoById,
	getCity,
	getCollectionCardIdsByCategoryId,
	isBot as isBotFromStateUtils,
} from 'Utils/stateUtils';
import {
	getPageNumberFromPageSortingParams,
	hasUrlSortingParams,
} from 'Utils/urlUtils';

import { setLazyOverride } from 'Thunks/app';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	CATEGORY_TYPE,
	NEXT_NEW_PRODUCTS_PAGINATION,
	PAGE_TYPE,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

const CitySubCategorySections = dynamic(
	() => import('Containers/common/cityCategoryPage/citySubCategorySections'),
);
const PopularCollectionsSection = dynamic(
	() =>
		import(
			/* webpackChunkName: PopularCollectionsSection */ 'Components/common/popularCollectionsSection'
		),
);

const CityCategoryPage = ({
	categoryId,
	helmetFunctions,
	cityCode,
	pageType,
	lang,
	location,
	pageSortingParams: pageSortingParamsProp,
	prismicLongFormContent,
}: TCategoryPageProps) => {
	const isDesktop = PlatformUtils.isDesktop();
	const SCROLL_OFFSET = isDesktop ? 234 : 142;

	const [tabResetScrollThreshold, setTabResetScrollThreshold] = useState(0);
	const [pageSortingParams, setPageSortingParams] = useState(
		pageSortingParamsProp,
	);
	const dispatch = useDispatch();

	const categoryDetails = useSelector(state =>
		getCategoriesInfoById(state, categoryId, cityCode),
	);
	const collectionCardIds = useSelector(
		state => getCollectionCardIdsByCategoryId(state, categoryId) ?? [],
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

	const cityUrlSlugs = getDecodedUrlSlugs(urlSlugs);

	let {
		urlSlugs: categoryUrlSlugs,
		displayName: categoryDisplayName,
		name: categoryName,
		heading: categoryHeading,
		ratingsInfo: categoryRatingsInfo,
	} = categoryDetails ?? {};

	categoryDisplayName = categoryDisplayName || categoryHeading;

	const doesUrlContainsSortingParams = hasUrlSortingParams(pageSortingParams);
	const inferredPageNo = getPageNumberFromPageSortingParams(
		pageSortingParams,
		PRODUCT_LIST_LIMIT,
	);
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
		name: categoryName,
		categoryHeading,
		heading: categoryHeading,
	});

	const { slices, lfcSuffixOverride, wrapInFAQSchema } =
		prismicLongFormContent || {};

	useEffect(() => {
		const topExperienceHeadingElemRect = document
			.querySelector('.top-experiences-section')
			?.getBoundingClientRect();

		if (topExperienceHeadingElemRect) {
			setTabResetScrollThreshold(topExperienceHeadingElemRect.top);
		}
	}, []);

	const handleSubCategoryCarouselTabClick = async (
		selectedSubCategory: TCategoriesAndSubCategoriesInfoItem,
		tabIndex: number,
	) => {
		if (isTicketCategory) {
			await dispatch(setLazyOverride());
			const sectionElem = document.getElementById(
				`subCategory-${selectedSubCategory.id}`,
			);

			const sectionElemBoundingRect =
				sectionElem?.getBoundingClientRect();

			if (sectionElemBoundingRect) {
				window.scrollTo({
					top:
						sectionElemBoundingRect.top +
						window.scrollY -
						SCROLL_OFFSET,
					behavior: 'smooth',
				});
			}
		}
		const { name } = selectedSubCategory;

		trackEvent({
			eventName: ANALYTICS_EVENTS.CATEGORY_SUBCATEGORY_PAGE.TAB_CLICKED,
			[ANALYTICS_PROPERTIES.TAB_NAME]: name,
			[ANALYTICS_PROPERTIES.RANKING]: tabIndex,
		});
	};

	const handleSubCategoryCarouselAllTabClick = (
		selectedSubCategory: TCategoriesAndSubCategoriesInfoItem,
		tabIndex: number,
	) => {
		if (isTicketCategory) {
			window.scrollTo({
				top: 0,
				behavior: 'smooth',
			});
		}
		const { name } = selectedSubCategory;
		trackEvent({
			eventName: ANALYTICS_EVENTS.CATEGORY_SUBCATEGORY_PAGE.TAB_CLICKED,
			[ANALYTICS_PROPERTIES.TAB_NAME]: name,
			[ANALYTICS_PROPERTIES.RANKING]: tabIndex,
		});
	};

	const sendPageViewEvent = () => {
		trackPageView({
			pageType: PAGE_TYPE.CATEGORY,
			[ANALYTICS_PROPERTIES.ENTITY_TYPE]: CATEGORY_TYPE.CATEGORY,
		});
	};

	useEffect(() => {
		sendPageViewEvent();
	}, []);

	return (
		<StyledCategoryPageWrapper $isTicketCategory={isTicketCategory}>
			<HelmetUtilities
				{...helmetFunctions}
				pageSortingParams={pageSortingParams}
				pageNo={inferredPageNo}
				isNoIndex={isNoIndex}
				isNoIndexFollow={doesUrlContainsSortingParams}
			/>
			<div className='page-header-wrapper'>
				<Conditional if={isDesktop}>
					<StyledCategoryBreadcrumbContainer>
						<BreadCrumb linkTexts={linkTexts} linkUrls={linkUrls} />
					</StyledCategoryBreadcrumbContainer>
				</Conditional>
				<Conditional if={categoryRatingsInfo?.showRatings}>
					<CategoryRatings ratingsInfo={categoryRatingsInfo!} />
				</Conditional>
				<LH1 className='page-heading'>{categoryHeading}</LH1>
			</div>
			<SubCategoryCarousel
				lang={lang}
				cityCode={cityCode}
				selectedCategoryId={Number(categoryId)}
				subCategoryCarousel
				onTabClick={handleSubCategoryCarouselTabClick}
				onAllTabClick={handleSubCategoryCarouselAllTabClick}
				useCustomTabClickHandler={isTicketCategory}
				variant={
					isTicketCategory
						? SubCategoryCarouselTabVariant.DEFAULT
						: SubCategoryCarouselTabVariant.UNDERLINED
				}
				trackSectionIntersection={isTicketCategory}
				topOffset={SCROLL_OFFSET}
				sticky={isTicketCategory}
				isTicketCategoryPage={isTicketCategory}
				categoryUrlSlugs={categoryUrlSlugs}
				resetTopThreshold={tabResetScrollThreshold}
				scrollAllInView
				autoScrollToActiveTab
			/>
			<div className='page-content-wrapper'>
				<Conditional if={collectionCardIds.length >= 2}>
					<div className='popular-collections-section'>
						<PopularCollectionsSection
							categoryId={Number(categoryId)}
						/>
					</div>
				</Conditional>

				<CityCategoryTopExperiences
					cityCode={currentCityCode}
					categoryId={categoryId}
					location={location}
					pageSortingParams={pageSortingParams}
					setPageSortingParams={setPageSortingParams}
					isDesktop={isDesktop}
					cityDisplayName={cityDisplayName}
					productListLimit={PRODUCT_LIST_LIMIT}
				/>
				<Conditional if={isTicketCategory}>
					<CitySubCategorySections
						categoryId={categoryId}
						cityCode={cityCode}
						lang={lang}
					/>
				</Conditional>

				<CityCategoryAdditionalContentSections
					categoryId={Number(categoryId)}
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
		</StyledCategoryPageWrapper>
	);
};

const CategoryRatings = ({ ratingsInfo }: TCategoryRatingsProps) => {
	const { averageRating, ratingsCount } = ratingsInfo;
	return (
		<StyledCategoryRatingsContainer>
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
		</StyledCategoryRatingsContainer>
	);
};

export default CityCategoryPage;
