import type { SystemStyleObject } from '@headout/pixie/types';

import type { thingsToDoSectionStylesRecipe } from 'Components/common/thingsToDoSection/style';

import type { TStarredCategoryOrSubCategory } from 'ReduxTypes/categories';

interface IEntity {
	id: number | string;
	isCategory: boolean;
	categoryId?: number;
	actualName: string;
	name?: string;
	heading?: string;
	as?: string;
	href?: string;
	subCategories?: Array<number>;
}

export interface IThingsToDoSectionProps {
	cityDisplayName: string;
	categoryId?: Number;
	categoriesAndSubCategoriesInfo: Array<IEntity>;
	isMobile?: boolean;
	starredCategoriesInfo?: Array<TStarredCategoryOrSubCategory>;
	onScrollIntoView?: (ref: any) => void;
	showStarredCategories?: boolean;
	showRevampedCityPage?: boolean;
	mwebPagePadding?: '16px' | '24px';
	overrideStyles?: {
		[key in keyof ReturnType<
			typeof thingsToDoSectionStylesRecipe
		>]: SystemStyleObject;
	};
}

export interface ICategoriesAndSubCategories {
	entityDetails: IEntity;
	subCategories?: Array<IEntity>;
}

export type TCategoriesAndSubCategoriesMap = Map<
	number,
	ICategoriesAndSubCategories
>;

export type TStarredCategoriesAndSubCategoriesList = Array<{
	entityDetails: IEntity;
	rank: number;
}>;
