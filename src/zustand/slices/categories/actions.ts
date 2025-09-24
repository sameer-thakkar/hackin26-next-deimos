import type { TCategory } from 'Zustand/entityTypes/category';
import type { TSubCategory } from 'Zustand/entityTypes/subcategory';
import type { TStateCreator } from 'Zustand/type';

import type { TCategoriesSliceActions } from './types';

export const categoriesStoreActions: TStateCreator<
	TCategoriesSliceActions
> = set => ({
	addCategories: (
		categories: (Omit<TCategory, 'subCategories'> & {
			subCategories: TSubCategory[];
		})[],
	) =>
		set(state => {
			categories.forEach(category => {
				const { subCategories } = category;
				subCategories.forEach(subCategory => {
					state.subCategories[subCategory.id] = subCategory;
				});
				state.categories[category.id] = {
					...category,
					subCategories: subCategories.map(subCategory =>
						String(subCategory.id),
					),
				};
			});
		}),
	addCategory: (
		category: Omit<TCategory, 'subCategories'> & {
			subCategories: TSubCategory[];
		},
	) =>
		set(state => {
			const { subCategories } = category;
			subCategories.forEach(subCategory => {
				state.subCategories[subCategory.id] = subCategory;
			});
			state.categories[category.id] = {
				...category,
				subCategories: subCategories.map(subCategory =>
					String(subCategory.id),
				),
			};
		}),
});
