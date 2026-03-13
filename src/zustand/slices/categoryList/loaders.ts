import { fetchCityCategories } from 'Services/category/fetchCityCategories';
import type { TStateCreator } from 'Zustand/type';

import type { TCategoryListSliceLoaders } from './types';

export const categoryListStoreLoaders: TStateCreator<
	TCategoryListSliceLoaders
> = (_, get) => ({
	loadCategoriesByCity: async (cityCode: string, language: string) => {
		try {
			const data = await fetchCityCategories(cityCode, language);
			const { categories, starredCategoriesAndSubCategories } = data;

			const {
				addCategoryList,
				addStarredCategoriesAndSubCategories,
				setCategoryListDataLoaded,
			} = get();

			// Add to Zustand store
			if (categories?.length) {
				addCategoryList(cityCode, categories);
			}

			// Add starred categories if available
			if (starredCategoriesAndSubCategories?.length) {
				addStarredCategoriesAndSubCategories(
					starredCategoriesAndSubCategories,
				);
			}

			setCategoryListDataLoaded(cityCode, true);
		} catch (err) {
			const { setCategoryListDataLoaded } = get();
			setCategoryListDataLoaded(cityCode, true);
			throw err;
		}
	},
});
