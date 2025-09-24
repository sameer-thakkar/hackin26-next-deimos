import type { TStarredCategoriesAndSubCategories } from 'Zustand/entityTypes/starredCategoriesAndSubCategories';
import type { TStateCreator } from 'Zustand/type';

import type { TStarredCategoriesAndSubCategoriesSliceActions } from './types';

export const starredCategoriesAndSubCategoriesStoreActions: TStateCreator<
	TStarredCategoriesAndSubCategoriesSliceActions
> = set => ({
	addStarredCategoriesAndSubCategories: (
		starredCategoriesAndSubCategories: TStarredCategoriesAndSubCategories[],
	) =>
		set(state => {
			state.starredCategoriesAndSubCategories = [
				...state.starredCategoriesAndSubCategories,
				...starredCategoriesAndSubCategories,
			];
		}),
	addStarredCategoryAndSubCategory: (
		starredCategoryAndSubCategory: TStarredCategoriesAndSubCategories,
	) =>
		set(state => {
			state.starredCategoriesAndSubCategories.push(
				starredCategoryAndSubCategory,
			);
		}),
});
