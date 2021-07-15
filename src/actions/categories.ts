import { ActionTypes } from 'Actions/actions';
import { CategoriesActionTypes } from 'ReduxTypes/categories';
import { CategoryFeedActionTypes } from 'ReduxTypes/categoryFeed';

export const requestCategories = (cityCode: string): CategoriesActionTypes => ({
	type: ActionTypes.REQUEST_CATEGORIES_AND_SUBCATEGORIES,
	cityCode,
});

export const receiveCategories = (
	cityCode: string,
	data: object,
	url: string,
): CategoriesActionTypes => ({
	type: ActionTypes.RECEIVE_CATEGORIES_AND_SUBCATEGORIES,
	cityCode,
	data,
	url,
});

export const receiveCategoryMap = (
	categoryMap: object,
	url: string,
): CategoryFeedActionTypes => ({
	type: ActionTypes.RECEIVE_CATEGORY_FEED,
	categoryMap,
	url,
});
