import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import SubCategoryCarousel from 'src/components/common/subCategoryCarousel';
import { getCityByCode } from 'Zustand/slices/cities/utils';
import { useZStore } from 'Zustand/ZustandProvider';

import { StarRating } from '@headout/espeon/components/StarRating';
import { getLanguage } from '@headout/espeon/constants/localisation';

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
import { SubCategoryCarouselTabVariant } from 'Components/common/subCategoryCarousel/interface';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import { trackEvent, trackPageView } from 'Utils/analytics';
import {
	checkIfTicketCategory,
	getBreadCrumbsForFilterViewPage,
} from 'Utils/categoryUtils';
import HelmetUtilities from 'Utils/helmetUtils';
import PlatformUtils from 'Utils/platformUtils';
import {
	getCategoriesInfoById,
	getCollectionCardIdsByCategoryId,
	isBot as isBotFromStateUtils,
} from 'Utils/stateUtils';
import {
	getPageNumberFromPageSortingParams,
	hasUrlSortingParams,
} from 'Utils/urlUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { setLazyOverride } from 'Thunks/app';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	ANALYTICS_ENTITY_TYPE,
	NEXT_NEW_PRODUCTS_PAGINATION,
	PAGE_TYPE,
} from 'Constants/constants';

const CitySubCategorySections = dynamic(
	() =>
		import(
			/* webpackChunkName: 'CitySubCategorySections' */ 'Containers/common/cityCategoryPage/citySubCategorySections'
		),
);
const PopularCollectionsSection = dynamic(
	() =>
		import(
			/* webpackChunkName: 'PopularCollectionsSection' */ 'Components/common/popularCollectionsSection'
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
	messages,
	payloadLongFormContent,
}: TCategoryPageProps) => {
	const isDesktop = PlatformUtils.isDesktop();
	const SCROLL_OFFSET = isDesktop ? 234 : 142;

	const [tabResetScrollThreshold, setTabResetScrollThreshold] = useState(0);
	const [pageSortingParams, setPageSortingParams] = useState(
		pageSortingParamsProp,
	);
	const dispatch = useAppDispatch();

	const categoryDetails = useAppSelector(state =>
		getCategoriesInfoById(state, categoryId, cityCode),
	);
	const collectionCardIds = useAppSelector(
		state => getCollectionCardIdsByCategoryId(state, categoryId) ?? [],
	);
	const isBot = useAppSelector(state => isBotFromStateUtils(state));
	const PRODUCT_LIST_LIMIT = isBot
		? 2 * NEXT_NEW_PRODUCTS_PAGINATION
		: isDesktop
		? 8
		: 4;
	const intl = useIntlAdapter();

	const currentCity = useZStore(state => getCityByCode(state, cityCode));
	const currentCityCode = currentCity?.cityCode || cityCode;
	const cityDisplayName = currentCity?.displayName || '';
	const cityId = currentCity?.id;
	const cityUrlSlugs = currentCity?.urlSlugs;
	const country = currentCity?.country;
	const { code: countryCode } = country || {};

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
		intl,
		cityDisplayName,
		cityUrlSlugs,
		categoryId,
		cityId,
		categoryUrlSlugs,
		categoryDisplayName,
		cityCode,
		name: categoryName,
	});

	const { payloadData } = payloadLongFormContent || {};
	const payloadBlocks = payloadData?.data?.content?.blocks;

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
			[ANALYTICS_PROPERTIES.ENTITY_TYPE]: ANALYTICS_ENTITY_TYPE.CATEGORY,
			...(countryCode && {
				[ANALYTICS_PROPERTIES.COUNTRY_CODE]: countryCode,
			}),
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
					<CategoryRatings
						ratingsInfo={categoryRatingsInfo!}
						lang={lang}
						isDesktop={isDesktop}
					/>
				</Conditional>
				<LH1 className='page-heading'>{categoryHeading}</LH1>
			</div>
			<SubCategoryCarousel
				lang={lang}
				cityCode={cityCode}
				messages={messages}
				selectedCategoryId={Number(categoryId)}
				subCategoryCarousel
				onTabClick={handleSubCategoryCarouselTabClick}
				onAllTabClick={handleSubCategoryCarouselAllTabClick}
				useAsLink={!isTicketCategory}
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
					payloadBlocks={payloadBlocks}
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

const CategoryRatings = ({
	ratingsInfo,
	lang,
	isDesktop,
}: TCategoryRatingsProps) => {
	const intl = useIntlAdapter();
	const { averageRating, ratingsCount } = ratingsInfo;
	return (
		<StyledCategoryRatingsContainer>
			<StarRating
				rating={averageRating}
				ratingCount={Number(ratingsCount)}
				size={isDesktop ? 'medium' : 'regular'}
				multipleStars={false}
				lang={getLanguage(lang)}
				ratingLabelText={intl.t('CMN_NEW')}
			/>
		</StyledCategoryRatingsContainer>
	);
};

export default CityCategoryPage;
