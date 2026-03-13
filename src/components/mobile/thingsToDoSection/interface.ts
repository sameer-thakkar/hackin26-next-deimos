import type { SystemStyleObject } from '@headout/pixie/types';

import type { thingsToDoSectionStylesRecipe } from 'Components/common/thingsToDoSection/style';

import type { EntityItem } from './types';

export type TThingsToDoSectionProps = {
	sectionTitle: string;
	isMobile?: boolean;
	onScrollIntoView?: (ref: React.RefObject<HTMLElement>) => void;
	showStarredCategories?: boolean;
	mwebPagePadding?: '16px' | '24px';
	overrideStyles?: {
		[key in keyof ReturnType<
			typeof thingsToDoSectionStylesRecipe
		>]: SystemStyleObject;
	};
};

export type TCategoriesAndSubCategories = {
	entityDetails: EntityItem;
	subCategories?: Array<EntityItem>;
};

export type TCategoriesAndSubCategoriesMap = Map<
	number,
	TCategoriesAndSubCategories
>;

export type TStarredCategoriesAndSubCategoriesList = Array<{
	entityDetails: EntityItem;
	rank: number;
}>;

export type TTrackingContext = {
	onCategoryTabClick?: ({ categoryName }: { categoryName: string }) => void;
	onSubCategoryClick?: ({
		name,
		categoryId,
	}: {
		name: string;
		categoryId?: number;
	}) => void;
	onViewAllClick?: ({
		name,
		categoryId,
	}: {
		name: string;
		categoryId?: number;
	}) => void;
	onStarredCategoryClick?: ({
		name,
		rank,
	}: {
		name: string;
		rank?: number;
	}) => void;
};
