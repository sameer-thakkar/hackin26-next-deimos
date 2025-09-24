import type { TSubCategory } from 'Zustand/entityTypes/subcategory';

export type TSubCategorySliceState = {
	subCategories: {
		[id: string]: TSubCategory;
	};
};

export type TSubCategorySliceActions = {
	addSubCategories: (subCategories: TSubCategory[]) => void;
	addSubCategory: (subCategory: TSubCategory) => void;
};

export type TSubCategorySlice = TSubCategorySliceState &
	TSubCategorySliceActions;
