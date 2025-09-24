import type { TSubCategory } from 'Zustand/entityTypes/subcategory';
import type { TStateCreator } from 'Zustand/type';

import type { TSubCategoryList, TSubCategoryListActions } from './types';

export const subCategoryListStoreActions: TStateCreator<
	TSubCategoryListActions
> = set => ({
	setSubCategoryList: (subCategoryList: TSubCategoryList) =>
		set({ subCategoryList }),
	addSubCategoryList: (key: string, subCategories: TSubCategory[]) => {
		set(state => {
			if (!state.subCategoryList[key]) {
				state.subCategoryList[key] = [];
			}

			const existingSubCategoryIds = state.subCategoryList[key]!;
			subCategories.forEach(subCategory => {
				if (!existingSubCategoryIds.includes(String(subCategory.id))) {
					state.subCategories[subCategory.id] = subCategory;
					existingSubCategoryIds.push(String(subCategory.id));
				}
			});
			state.subCategoryList[key] = existingSubCategoryIds;
		});
	},
});
