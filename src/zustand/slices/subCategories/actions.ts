import type { TSubCategory } from 'Zustand/entityTypes/subcategory';
import type { TStateCreator } from 'Zustand/type';

import type { TSubCategorySliceActions } from './types';

export const subCategoryStoreActions: TStateCreator<
	TSubCategorySliceActions
> = set => ({
	addSubCategories: (subCategories: TSubCategory[]) =>
		set(state => {
			subCategories.forEach(subCategory => {
				state.subCategories[subCategory.id] = subCategory;
			});
		}),
	addSubCategory: (subCategory: TSubCategory) =>
		set(state => {
			state.subCategories[subCategory.id] = subCategory;
		}),
});
