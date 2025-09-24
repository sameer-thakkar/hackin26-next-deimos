import type { TCategory } from 'Zustand/entityTypes/category';
import type { TSubCategory } from 'Zustand/entityTypes/subcategory';

export type TCategoryListState = {
	categoryList: TCategoryList;
};

export type TCategoryListActions = {
	setCategoryList: (categoryList: TCategoryList) => void;
	addCategoryList: (
		key: string,
		categories: (Omit<TCategory, 'subCategories'> & {
			subCategories: TSubCategory[];
		})[],
	) => void;
};

export type TCategoryListSlice = TCategoryListState & TCategoryListActions;

export type TCategoryList = {
	[key: string]: string[];
};
