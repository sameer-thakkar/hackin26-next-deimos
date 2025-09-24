import type { TCategory } from 'Zustand/entityTypes/category';
import type { TSubCategory } from 'Zustand/entityTypes/subcategory';

export type TCategoriesSliceState = {
	categories: {
		[id: string]: TCategory;
	};
};

export type TCategoriesSliceActions = {
	addCategories: (
		categories: (Omit<TCategory, 'subCategories'> & {
			subCategories: TSubCategory[];
		})[],
	) => void;
	addCategory: (
		category: Omit<TCategory, 'subCategories'> & {
			subCategories: TSubCategory[];
		},
	) => void;
};

export type TCategoriesSlice = TCategoriesSliceState & TCategoriesSliceActions;
