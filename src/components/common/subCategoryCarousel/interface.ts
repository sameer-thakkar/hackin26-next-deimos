import type { Dispatch, SetStateAction } from 'react';

import type { TCategoriesAndSubCategoriesInfoItem } from 'Components/common/categoriesAndSubCategories/interface';

import type { TIntlMessages } from 'I18n/types';

export type TSubCategoryCarouselElementProps = {
	lang: string;
	cityCode: string;
	/** Bundled locale JSON from page props; required for SSR labels in connect(). */
	messages?: TIntlMessages;
	selectedCategoryId: number;
	subCategoryCarousel?: boolean;
	isSubCategoryPage?: boolean;
	isTicketCategoryPage?: boolean;
	subCategoryId?: number;
	categoriesAndSubCategoriesInfo?: Array<TCategoriesAndSubCategoriesInfoItem>;
	onTabClick?: (
		tabData: TCategoriesAndSubCategoriesInfoItem,
		tabIndex: number,
	) => void;
	useAsLink?: boolean;
	scrollToActiveTab?: boolean;
	renderImagesInServer?: boolean;
	showAllCards?: boolean;
	noOfCards?: number;
	showAlphabetically?: boolean;
	variant?: SubCategoryCarouselTabVariant;
	trackSectionIntersection?: boolean;
	sticky?: boolean;
	topOffset?: number;
	sectionIdPrefix?: string;
	resetTopThreshold?: number;
	onAllTabClick?: (
		tabData: TCategoriesAndSubCategoriesInfoItem,
		tabIndex: number,
	) => void;
	isOnTicketedSubCategoryPage?: boolean;
	categoryUrlSlugs?: Record<string, string>;
};

export type TSubCategoryCarouselTabProps = {
	subCategory: TCategoriesAndSubCategoriesInfoItem;
	useAsLink?: boolean;
	onTabClick?: (
		tabData: TCategoriesAndSubCategoriesInfoItem,
		tabIndex: number,
	) => void;
	variant?: SubCategoryCarouselTabVariant;
	activeTab: string | null;
	setActiveTab: Dispatch<SetStateAction<string | null>>;
	getSectionId: (id: string) => string;
	onAllTabClick?: (
		tabData: TCategoriesAndSubCategoriesInfoItem,
		tabIndex: number,
	) => void;
	rank: number;
	url?: string;
};

export enum SubCategoryCarouselTabVariant {
	DEFAULT = 'DEFAULT',
	UNDERLINED = 'UNDERLINED',
}
