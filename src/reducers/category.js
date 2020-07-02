import { fromJS, List, Map } from 'immutable';
import { ActionTypes } from 'Actions/actions';
import { categoryActions } from 'Actions/category';
import { Category, CategoryByCityCode } from 'Models/category';
import { CategoryStore } from 'Models/store/category';

const initialState = new CategoryStore({
	byId: fromJS({}),
	byCityCode: fromJS({}),
	categoryMap: fromJS({}),
	safetyCategories: new List([]),
	status: fromJS({}),
});

export const categoryStore = (state = initialState, action) => {
	switch (action.type) {
		case categoryActions.REQUEST_CATEGORIES: {
			const { statusKey } = action;
			return state.mergeIn(
				['status', 'isFetching'],
				new Map().set(statusKey, true),
			);
		}
		case categoryActions.SET_SAFE_CATEGORIES: {
			const { categoryId } = action;
			return state.mergeIn(
				['safetyCategories'],
				new List([categoryId]),
			);
		}
		case categoryActions.RECEIVE_CATEGORY_MAP: {
			const { categoryMap } = action;
			return state.mergeIn(['categoryMap'], categoryMap);
		}
		case categoryActions.RECEIVE_CATEGORIES: {
			const { categories, statusKey } = action;

			const categoriesByCityCode = fromJS(categories).groupBy(x =>
				x.get('cityCode'),
			);

			const { byCityCode, byId } = state;
			let newByCityCode = byCityCode;
			let newById = byId;
			categoriesByCityCode.keySeq().forEach(cityCode => {
				const cs = categoriesByCityCode.get(cityCode); // new categories in cityCode
				const ids = byCityCode.has(cityCode)
					? byCityCode.getIn([cityCode, 'ids'])
					: new List();
				const superCategoryIds = byCityCode.has(cityCode)
					? byCityCode.getIn([cityCode, 'superCategoryIds'])
					: new List();
				let newIds = ids;
				let newSuperCategoryIds = superCategoryIds;
				cs.forEach(c => {
					const {
						id,
						parentIds,
						childrenIds,
						primaryParentId,
						...otherProps
					} = c.toJS();
					const categoryId = id.toString();
					let category = new Category(
						fromJS({
							id: categoryId,
							parentIds: parentIds.map(d => d.toString()),
							childrenIds: childrenIds.map(d => d.toString()),
							primaryParentId: primaryParentId.toString(),
							...otherProps,
						}),
					);
					// retaining longform description from the old data when present
					if (
						byId.has(categoryId) &&
						!category.get('longFormDescription') &&
						byId.getIn([categoryId, 'longFormDescription'])
					) {
						category = category.set(
							'longFormDescription',
							byId.getIn([categoryId, 'longFormDescription']),
						);
					}
					const isSuper = otherProps.super;
					if (!newIds.contains(categoryId))
						newIds = newIds.push(categoryId);
					if (isSuper && !newSuperCategoryIds.contains(categoryId))
						newSuperCategoryIds = newSuperCategoryIds.push(
							categoryId,
						);
					newById = newById.set(categoryId, category);
				});
				const newCategoryByCityCode = new CategoryByCityCode(
					fromJS({
						ids: newIds,
						superCategoryIds: newSuperCategoryIds,
					}),
				);
				newByCityCode = newByCityCode.set(
					cityCode,
					newCategoryByCityCode,
				);
			});

			return state
				.mergeIn(
					['status', 'isFetching'],
					new Map().set(statusKey, false),
				)
				.mergeDeepIn(['byCityCode'], newByCityCode)
				.mergeIn(['byId'], newById);
		}
		default:
			return state;
	}
};

export const subCategories = (state = new Map({}), action) => {
	switch (action.type) {
		case ActionTypes.REQUEST_SUB_CATEGORIES: {
			const { category } = action;
			return state.mergeDeep(
				new Map({}).set(
					category,
					new Map({
						subCategories: new List([]),
						isFetching: true,
					}),
				),
			);
		}
		case ActionTypes.RECEIVE_SUB_CATEGORIES: {
			const { category, subCategories: subs } = action;
			return state.set(
				category,
				new Map({
					subCategories: subs,
					isFetching: false,
				}),
			);
		}
		default:
			return state;
	}
};
