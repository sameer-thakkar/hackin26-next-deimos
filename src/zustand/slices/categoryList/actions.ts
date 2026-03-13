import type { TCategory } from 'Zustand/entityTypes/category';
import type { TSubCategory } from 'Zustand/entityTypes/subcategory';
import type { TStateCreator } from 'Zustand/type';

import type { TCategoryList, TCategoryListActions } from './types';

export const categoryListStoreActions: TStateCreator<
	TCategoryListActions
> = set => ({
	setCategoryList: (categoryList: TCategoryList) => set({ categoryList }),
	addCategoryList: (
		key: string,
		categories: (Omit<TCategory, 'subCategories'> & {
			subCategories: TSubCategory[];
		})[],
	) => {
		set(state => {
			if (!state.categoryList[key]) {
				state.categoryList[key] = [];
			}

			const existingCategoryIds = state.categoryList[key]!;
			const existingSubCategoryIds = state.subCategoryList[key] ?? [];
			categories.forEach(category => {
				if (!existingCategoryIds.includes(String(category.id))) {
					const { subCategories } = category;
					subCategories.forEach(subCategory => {
						state.subCategories[subCategory.id] = subCategory;
					});
					const subCategoryIds = subCategories.map(subCategory =>
						String(subCategory.id),
					);
					existingSubCategoryIds.push(...subCategoryIds);
					state.categories[category.id] = {
						...category,
						subCategories: subCategoryIds,
					};
					existingCategoryIds.push(String(category.id));
				}
			});
			state.categoryList[key] = existingCategoryIds;
			state.subCategoryList[key] = existingSubCategoryIds;
		});
	},
	setCategoryListDataLoaded: (key: string, loaded: boolean) =>
		set(state => {
			state.categoryListDataLoaded[key] = loaded;
		}),
});
