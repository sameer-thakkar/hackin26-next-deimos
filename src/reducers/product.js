import { ActionTypes } from 'Actions/actions';
import { combineUnique, customMergeDeep } from 'Utils/gen';
import { getDiscountedFuturesExpiryDate } from 'Utils/productUtils';

const initialState = {
	byId: {},
	byCardId: {},
	status: { isFetching: { byId: {}, byIds: {} } },
};

const addProductCardsToState = (state, productCards) => {
	const productCardsById = productCards.reduce((acc, p) => {
		const { id } = p;
		return {
			...acc,
			[id.toString()]: p,
		};
	}, {});
	return {
		...state,
		byCardId: {
			...state.byCardId,
			...productCardsById,
		},
		status: {
			...state['status'],
			isFetching: {
				...state['status']['isFetching'],
				byIds: false,
			},
		},
	};
};

export const productStore = (state = initialState, action) => {
	switch (action.type) {
		case ActionTypes.REQUEST_PRODUCTS: {
			return {
				...state,

				status: {
					...state['status'],

					isFetching: {
						...state['status']['isFetching'],
						byIds: true,
					},
				},
			};
		}
		case ActionTypes.RECEIVE_PRODUCTS: {
			const { productCards } = action;
			return addProductCardsToState(state, productCards);
		}
		case ActionTypes.RECEIVE_SIMILAR_PRODUCTS:
		case ActionTypes.RECEIVE_PRODUCT_LIST: {
			const { productCards } = action;
			return addProductCardsToState(state, productCards);
		}
		case ActionTypes.REQUEST_PRODUCT: {
			return {
				...state,
				status: {
					...state.status,
					isFetching: {
						...state.status.isFetching,
						byId: {
							...state.status.isFetching.byId,
							[String(action.id)]: true,
						},
					},
				},
			};
		}
		case ActionTypes.RECEIVE_PRODUCT: {
			const { productJson } = action;
			const { id, variants } = productJson;
			const discountedFuturesExpiryDate = getDiscountedFuturesExpiryDate(
				variants,
			);
			const productMap = state?.byId;
			const productObj = {
				...productJson,
				discountedFuturesExpiryDate,
			};
			return {
				...state,
				byId: { ...productMap, [String(id)]: productObj },
				status: {
					...state.status,
					isFetching: {
						...state.status.isFetching,
						byId: {
							...state.status.isFetching.byId,
							[String(id)]: false,
						},
					},
				},
			};
		}
		case ActionTypes.RESET_PRODUCT: {
			const { id } = action.payload;
			const product = {
				id: Number(id),
			};
			return {
				...state,

				byId: {
					...state['byId'],
					[String(id)]: product,
				},
			};
		}
		default:
			return state;
	}
};

export const similarProductStore = (state = {}, action) => {
	switch (action.type) {
		case ActionTypes.REQUEST_SIMILAR_PRODUCTS: {
			const { id } = action;
			return customMergeDeep(state, {
				...{},
				[id]: {
					productIdList: [],
					isFetching: true,
				},
			});
		}
		case ActionTypes.RECEIVE_SIMILAR_PRODUCTS: {
			const { id, productIdList } = action;
			const finalProductIdList = combineUnique(
				state?.[id]?.productIdList,
				productIdList,
			);
			return {
				...state,
				[id]: {
					productIdList: finalProductIdList,
					isFetching: false,
				},
			};
		}
		default:
			return state;
	}
};
