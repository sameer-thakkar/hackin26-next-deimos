import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { getCityByCode } from 'Zustand/slices/cities/utils';
import { useZStore } from 'Zustand/ZustandProvider';

import { StarRating } from '@headout/espeon/components/StarRating';
import { getLanguage } from '@headout/espeon/constants/localisation';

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
import type { TCategoriesAndSubCategoriesInfoItem } from 'Components/common/categoriesAndSubCategories/interface';
import Conditional from 'Components/common/conditional';
import LH1 from 'Components/common/localizedTags/localizedHeading1';
import LP from 'Components/common/localizedTags/localizedParagraph';
import SubCategoryCarousel from 'Components/common/subCategoryCarousel';
import { SubCategoryCarouselTabVariant } from 'Components/common/subCategoryCarousel/interface';

import { useAppSelector } from 'Hooks/useAppSelector';
import {
	sendVariableToDataLayer,
	trackEvent,
	trackPageView,
} from 'Utils/analytics';
import {
	checkIfTicketCategory,
	getBreadCrumbsForFilterViewPage,
	getCategoryUrl,
} from 'Utils/categoryUtils';
import HelmetUtilities from 'Utils/helmetUtils';
import PlatformUtils from 'Utils/platformUtils';
import {
	getCategoriesInfoById,
	getCollectionCardIdsBySubcategoryId,
	getSubCategoriesInfoById,
	isBot as isBotFromStateUtils,
} from 'Utils/stateUtils';
import {
	getPageNumberFromPageSortingParams,
	hasUrlSortingParams,
} from 'Utils/urlUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	ANALYTICS_ENTITY_TYPE,
	NEXT_NEW_PRODUCTS_PAGINATION,
	PAGE_TYPE,
} from 'Constants/constants';

const PopularCollectionsSection = dynamic(
	() =>
		import(
			/* webpackChunkName: 'PopularCollectionsSection' */ 'Components/common/popularCollectionsSection'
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
	messages,
	payloadLongFormContent,
}: TSubCategoryPageProps) => {
	const isDesktop = PlatformUtils.isDesktop();
	const [pageSortingParams, setPageSortingParams] = useState(
		pageSortingParamsProp,
	);

	const categoryDetails = useAppSelector(state =>
		getCategoriesInfoById(state, categoryId, cityCode),
	);
	const subCategoryDetails = useAppSelector(state =>
		getSubCategoriesInfoById(state, subCategoryId, cityCode),
	);
	const collectionCardIds = useAppSelector(
		state =>
			getCollectionCardIdsBySubcategoryId(state, subCategoryId) ?? [],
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

	const inferredPageNo = getPageNumberFromPageSortingParams(
		pageSortingParams,
		PRODUCT_LIST_LIMIT,
	);

	const doesUrlContainsSortingParams = hasUrlSortingParams(pageSortingParams);
	const categoryUrl = getCategoryUrl({
		category: categoryDetails,
		paramLang: lang,
	});
	let {
		urlSlugs: categoryUrlSlugs,
		displayName: categoryDisplayName,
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
		intl,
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

	const { payloadData } = payloadLongFormContent || {};
	const payloadBlocks = payloadData?.data?.content?.blocks;

	const sendPageViewEvent = () => {
		trackPageView({
			pageType: PAGE_TYPE.CATEGORY,
			[ANALYTICS_PROPERTIES.ENTITY_TYPE]:
				ANALYTICS_ENTITY_TYPE.SUB_CATEGORY,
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
						lang={lang}
					/>
				</Conditional>
				<Conditional if={!isDesktop && isTicketCategory}>
					<Link
						prefetch={false}
						href={categoryUrl!}
						passHref
						className='category-link-tag'
					>
						<LP className='category-link-tag-text'>
							{categoryDisplayName}
						</LP>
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
						lang={lang}
					/>
				</Conditional>
			</div>
			<SubCategoryCarousel
				lang={lang}
				cityCode={cityCode}
				messages={messages}
				selectedCategoryId={Number(categoryId)}
				subCategoryId={Number(subCategoryId)}
				subCategoryCarousel
				variant={SubCategoryCarouselTabVariant.UNDERLINED}
				isSubCategoryPage
				isOnTicketedSubCategoryPage={isTicketCategory}
				categoryUrlSlugs={categoryUrlSlugs}
				onTabClick={handleSubCategoryCarouselTabClick}
				useAsLink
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
		</StyledCitySubCategoryPageWrapper>
	);
};

const SubCategoryRatings = ({
	ratingsInfo,
	isTicketCategory,
	lang,
}: TSubCategoryRatingsProps) => {
	const intl = useIntlAdapter();
	const { averageRating, ratingsCount } = ratingsInfo;
	return (
		<StyledSubCategoryRatingsContainer $isTicketCategory={isTicketCategory}>
			<StarRating
				rating={Number(averageRating.toPrecision(2))}
				ratingCount={Number(ratingsCount)}
				size='large'
				multipleStars={false}
				lang={getLanguage(lang)}
				ratingLabelText={intl.t('CMN_NEW')}
			/>
		</StyledSubCategoryRatingsContainer>
	);
};

export default CitySubCategoryPage;
