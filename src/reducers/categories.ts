// @ts-nocheck
import { fromJS } from 'immutable';
import { ActionTypes } from 'Actions/actions';
import { CategoriesStoreType } from 'ReduxTypes/categories';

const initialState: CategoriesStoreType = fromJS({
	byCityCode: fromJS({}),
	categories: fromJS({}),
	subCategories: fromJS({}),
	categoriesMap: fromJS({}),
	status: fromJS({}),
});

export const categoriesStore = (state = initialState, action) => {
	switch (action.type) {
		case ActionTypes.REQUEST_CATEGORIES_AND_SUBCATEGORIES: {
			const { cityCode } = action;
			return state.mergeIn(
				['status'],
				fromJS({
					[cityCode]: true,
				}),
			);
		}
		case ActionTypes.RECEIVE_CATEGORIES_AND_SUBCATEGORIES: {
			const { cityCode, data } = action;
			let categories = {};
			let subCategoriesInfo = {};
			let categoryIdsByCityCode = [];
			data.categories.forEach(category => {
				const { id, subCategories, ...otherProperties } = category;
				categories[id] = {
					id,
					subCategories: subCategories.map(({ id }) => id),
					...otherProperties,
				};
				subCategories.forEach(subCategory => {
					const { id } = subCategory;
					subCategoriesInfo[id] = {
						...subCategory,
					};
				});
				categoryIdsByCityCode.push(id);
			});
			return state
				.mergeIn(
					['byCityCode'],
					fromJS({
						[cityCode]: categoryIdsByCityCode,
					}),
				)
				.mergeIn(['subCategories'], fromJS({ ...subCategoriesInfo }))
				.mergeIn(['subCategories'], fromJS({
					[cityCode]: { ...subCategoriesInfo }
				}))
				.mergeIn(['categories'], fromJS({
					[cityCode]:{ ...categories }
				}))
				.mergeIn(['categories'], fromJS({ ...categories }));
		}
		case ActionTypes.RECEIVE_CATEGORY_FEED: {
			const { categoryMap } = action;
			return state.mergeIn(
				['categoriesMap'],
				fromJS({
					...categoryMap,
				}),
			);
		}
		default:
			return state;
	}
};
