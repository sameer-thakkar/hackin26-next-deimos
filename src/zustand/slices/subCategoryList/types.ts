import type { TSubCategory } from 'Zustand/entityTypes/subcategory';

export type TSubCategoryListState = {
	subCategoryList: TSubCategoryList;
};

export type TSubCategoryListActions = {
	setSubCategoryList: (subCategoryList: TSubCategoryList) => void;
	addSubCategoryList: (key: string, subCategories: TSubCategory[]) => void;
};

export type TSubCategoryListSlice = TSubCategoryListState &
	TSubCategoryListActions;

export type TSubCategoryList = {
	[key: string]: string[];
};
