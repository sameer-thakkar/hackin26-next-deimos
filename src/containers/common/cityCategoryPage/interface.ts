import { Dispatch, SetStateAction } from 'react';

import type { TBlogPostType } from 'Components/common/blogsSection/interface';

import { getLocationObjectFromRouter } from 'Utils/urlUtils';

import { FILTER_VIEW_PAGE_TYPE } from 'Constants/constants';

export type TCategoryPageProps = {
	cityCode: string;
	query: string;
	categoryId: string;
	pageType: keyof typeof FILTER_VIEW_PAGE_TYPE;
	location: ReturnType<typeof getLocationObjectFromRouter>;
	helmetFunctions: any;
	pageSortingParams: string;
	lang: string;
	prismicLongFormContent: Record<string, any>;
};

export type TCategoryRatingsProps = {
	ratingsInfo: {
		averageRating: number;
		ratingsCount: number;
		showRating?: boolean;
	};
};

export type TCityCategoryTopExperienceProps = {
	cityCode: string;
	categoryId: string;
	location: ReturnType<typeof getLocationObjectFromRouter>;
	pageSortingParams: string;
	setPageSortingParams: Dispatch<SetStateAction<string>>;
	isDesktop: boolean;
	cityDisplayName: string;
	productListLimit?: number;
	isSubCategoryPage?: boolean;
	subCategoryId?: string;
};

export type TCitySubCategorySectionsProps = {
	categoryId: string;
	cityCode: string;
	lang: string;
};

export type TSubCategorySectionProps = {
	displayName: string;
	name: string;
	id: string;
	urlSlugs: Record<string, string>;
	isDesktop: boolean;
	cityCode: string;
	lang: string;
};

export type TCityCategoryAdditionalSectionProps = {
	cityCode: string;
	lang: string;
	categoryId: number;
	subCategoryId?: number;
	slices?: any;
	lfcSuffixOverride?: any;
	entityDisplayName?: string;
	wrapInFAQSchema?: any;
	pageType: string;
	isDesktop: boolean;
};
