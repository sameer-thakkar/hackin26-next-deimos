import type { TStoreState } from 'Zustand/type';

import { getCurrentCityCode } from 'Utils/stateUtils';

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
	rStoreLoadedDataPropsSelector: (state: any) => {
		const currentCityCode = getCurrentCityCode(state);
		return {
			currentCityCode,
		};
	},
	zStoreLoadedDataPropsSelector: (state: TStoreState) => {
		const { addCategoryList, addStarredCategoriesAndSubCategories } = state;
		return {
			addCategoryList,
			addStarredCategoriesAndSubCategories,
		};
	},
};
