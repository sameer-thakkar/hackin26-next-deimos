import { ActionTypes } from 'Actions/actions';
import { CategoriesStoreType } from 'ReduxTypes/categories';

const initialState: CategoriesStoreType = {
	byCityCode: {},
	categories: {},
	subCategories: {},
	sections: {},
	status: {},
};

export const categoriesStore = (state = initialState, action) => {
	switch (action.type) {
		case ActionTypes.REQUEST_CATEGORIES_AND_SUBCATEGORIES: {
			const { cityCode } = action;
			return {
				...state,
				status: {
					...state.status,
					[cityCode]: true,
				},
			};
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
			return {
				...state,
				byCityCode: {
					...state.byCityCode,
					[cityCode]: categoryIdsByCityCode,
				},
				subCategories: {
					...state.subCategories,
					...subCategoriesInfo,
					[cityCode]: { ...subCategoriesInfo },
				},
				categories: {
					...state.categories,
					[cityCode]: { ...categories },
					...categories,
				},
			};
		}
		case ActionTypes.RECEIVE_CATEGORY_SECTIONS: {
			const { payload } = action;
			const {
				sections,
				city: { cityCode },
			} = payload;
			return {
				...state,
				sections: {
					...state.sections,
					[cityCode]: sections,
				},
			};
		}
		default:
			return state;
	}
};
