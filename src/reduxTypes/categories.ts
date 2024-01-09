import { ActionTypes } from 'Actions/actions';

interface requestCategoriesAction {
	type: typeof ActionTypes.REQUEST_CATEGORIES_AND_SUBCATEGORIES;
	cityCode: string;
}

interface receiveCategoriesAction {
	type: typeof ActionTypes.RECEIVE_CATEGORIES_AND_SUBCATEGORIES;
	cityCode: string;
	data: object;
	url: string;
}

export type CategoriesActionTypes =
	| requestCategoriesAction
	| receiveCategoriesAction;

export type CategoriesStoreType = {
	byCityCode: any;
	status: any;
	categories: any;
	subCategories: any;
	sections: any;
	starredCategoriesAndSubCategoriesByCityCode: {
		[key: string]: TStarredCategoryOrSubCategory;
	};
};

export type TStarredCategoryOrSubCategory = {
	id: number;
	isCategory: boolean;
	rank: number;
};

export enum CategoryType {
	CATEGORY = 'CATEGORY',
	SUB_CATEGORY = 'SUB_CATEGORY',
}
