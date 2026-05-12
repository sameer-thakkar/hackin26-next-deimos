import { getCurrentCityCode } from 'Zustand/slices/cities/utils';
import type { TStoreState } from 'Zustand/type';

export const BrowseByThemesDataStoreHelper = {
	storeLoadedData: (data: any, props?: any) => {
		const { categories, starredCategoriesAndSubCategories } = data;
		const {
			currentCityCode,
			addCategoryList,
			addStarredCategoriesAndSubCategories,
		} = props ?? {};
		addCategoryList(currentCityCode, categories);
		addStarredCategoriesAndSubCategories(starredCategoriesAndSubCategories);
	},
	rStoreLoadedDataPropsSelector: () => ({}),
	zStoreLoadedDataPropsSelector: (state: TStoreState) => {
		const { addCategoryList, addStarredCategoriesAndSubCategories } = state;
		const currentCityCode = getCurrentCityCode(state);
		return {
			addCategoryList,
			addStarredCategoriesAndSubCategories,
			currentCityCode,
		};
	},
};
