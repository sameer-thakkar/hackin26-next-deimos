import { ActionTypes } from 'Actions/actions';
import {
	CategoriesStoreType,
	TStarredCategoryOrSubCategory,
} from 'ReduxTypes/categories';

const initialState: CategoriesStoreType = {
	byCityCode: {},
	categories: {},
	subCategories: {},
	sections: {},
	status: {},
	starredCategoriesAndSubCategoriesByCityCode: {},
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
			const { categories, starredCategoriesAndSubCategories } = data;
			let updatedCategories = {};
			let subCategoriesInfo = {};
			let categoryIdsByCityCode = [];
			const starredCategoriesAndSubCategoriesForCity: Array<TStarredCategoryOrSubCategory> =
				[];
			categories.forEach(category => {
				const { id, subCategories, ...otherProperties } = category;
				updatedCategories[id] = {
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
			starredCategoriesAndSubCategories.forEach(item => {
				const { categoryId, subCategoryId, rank } = item;
				starredCategoriesAndSubCategoriesForCity.push({
					id: categoryId ?? subCategoryId,
					isCategory: !!categoryId,
					rank,
				});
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
					[cityCode]: { ...updatedCategories },
					...updatedCategories,
				},
				starredCategoriesAndSubCategoriesByCityCode: {
					...state.starredCategoriesAndSubCategoriesByCityCode,
					[cityCode]: [...starredCategoriesAndSubCategoriesForCity],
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
