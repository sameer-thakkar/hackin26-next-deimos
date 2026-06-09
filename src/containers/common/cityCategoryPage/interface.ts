import type { Dispatch, SetStateAction } from 'react';

import type { getLocationObjectFromRouter } from 'Utils/urlUtils';
import type { TIntlMessages } from 'I18n/types';

import type { FILTER_VIEW_PAGE_TYPE } from 'Constants/constants';

type TCategoryPageLocation = ReturnType<typeof getLocationObjectFromRouter>;

export type TCategoryPageProps = {
	cityCode: string;
	query: string;
	categoryId: string;
	pageType: keyof typeof FILTER_VIEW_PAGE_TYPE;
	location: TCategoryPageLocation;
	helmetFunctions: any;
	pageSortingParams: string;
	lang: string;
	/** Bundled next-intl messages from `getAppCommonPageProps` — used by SubCategoryCarousel SSR. */
	messages: TIntlMessages;
	payloadLongFormContent: Record<string, any>;
};

export type TCategoryRatingsProps = {
	ratingsInfo: {
		averageRating: number;
		ratingsCount: number | string;
		showRating?: boolean;
	};
	lang: string;
	isDesktop?: boolean;
};

export type TCityCategoryTopExperienceProps = {
	cityCode: string;
	categoryId: string;
	location?: TCategoryPageLocation;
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
	payloadBlocks?: any;
	entityDisplayName?: string;
	pageType: string;
	isDesktop: boolean;
};
