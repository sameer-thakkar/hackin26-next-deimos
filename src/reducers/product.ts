import { combineUnique, customMergeDeep } from 'Utils/gen';

import { ActionTypes } from 'Actions/actions';

const initialState = {
	byId: {},
	byCardId: {},
	status: { isFetching: { byId: {}, byIds: {} } },
};

const addProductCardsToState = (state: any, productCards: any) => {
	const productCardsById = productCards.reduce((acc: any, p: any) => {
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

// @ts-expect-error TS(7006): Parameter 'action' implicitly has an 'any' type.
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
			const { id } = productJson;
			const productMap = state?.byId;
			return {
				...state,
				byId: { ...productMap, [String(id)]: productJson },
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

// @ts-expect-error TS(7006): Parameter 'action' implicitly has an 'any' type.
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
				// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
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
