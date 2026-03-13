import type { TCategory } from 'Zustand/entityTypes/category';
import type { TSubCategory } from 'Zustand/entityTypes/subcategory';

export type TCategoryListState = {
	categoryList: TCategoryList;
	categoryListDataLoaded: Record<string, boolean>;
};

export type TCategoryListActions = {
	setCategoryList: (categoryList: TCategoryList) => void;
	addCategoryList: (
		key: string,
		categories: (Omit<TCategory, 'subCategories'> & {
			subCategories: TSubCategory[];
		})[],
	) => void;
	setCategoryListDataLoaded: (key: string, loaded: boolean) => void;
};

export type TCategoryListSliceLoaders = {
	loadCategoriesByCity: (cityCode: string, language: string) => Promise<void>;
};

export type TCategoryListSlice = TCategoryListState &
	TCategoryListActions &
	TCategoryListSliceLoaders;

export type TCategoryList = {
	[key: string]: string[];
};
