import type { TStarredCategoriesAndSubCategories } from 'Zustand/entityTypes/starredCategoriesAndSubCategories';

export type TStarredCategoriesAndSubCategoriesSliceState = {
	starredCategoriesAndSubCategories: TStarredCategoriesAndSubCategories[];
};

export type TStarredCategoriesAndSubCategoriesSliceActions = {
	addStarredCategoriesAndSubCategories: (
		starredCategoriesAndSubCategories: TStarredCategoriesAndSubCategories[],
	) => void;
	addStarredCategoryAndSubCategory: (
		starredCategoryAndSubCategory: TStarredCategoriesAndSubCategories,
	) => void;
};

export type TStarredCategoriesAndSubCategoriesSlice =
	TStarredCategoriesAndSubCategoriesSliceState &
		TStarredCategoriesAndSubCategoriesSliceActions;
