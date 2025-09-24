import type { SystemStyleObject } from '@headout/pixie/types';

import type { thingsToDoSectionStylesRecipe } from 'Components/common/thingsToDoSection/style';

type TEntity = {
	id: number | string;
	isCategory: boolean;
	categoryId?: number;
	actualName: string;
	name?: string;
	heading?: string;
	as?: string;
	href?: string;
	subCategories?: Array<number>;
};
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
	entityDetails: TEntity;
	subCategories?: Array<TEntity>;
};

export type TCategoriesAndSubCategoriesMap = Map<
	number,
	TCategoriesAndSubCategories
>;

export type TStarredCategoriesAndSubCategoriesList = Array<{
	entityDetails: TEntity;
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
