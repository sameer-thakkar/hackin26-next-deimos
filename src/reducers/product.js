import { fromJS } from 'immutable';
import { List, Map } from 'immutable';
import { ActionTypes } from 'Actions/actions';
import Gen from 'Utils/gen';
import Product from 'Models/product';
import ProductCard from 'Models/productCard';
import { ProductStore } from 'Models/store/product';
import ProductUtils from 'Utils/productUtils';

const initialState = new ProductStore({
	byId: fromJS({}),
	byCardId: fromJS({}),
	status: fromJS({ isFetching: { byId: {}, byIds: {} } }),
});

const addProductCardsToState = (state, productCards) => {
	const productCardsById = productCards.reduce((acc, p) => {
		const { id } = p;
		return acc.set(id.toString(), new ProductCard(fromJS(p)));
	}, new Map({}));
	return state
		.setIn(['status', 'isFetching', 'byIds'], false)
		.mergeIn(['byCardId'], productCardsById);
};

export const productStore = (state = initialState, action) => {
	switch (action.type) {
		case ActionTypes.REQUEST_PRODUCTS: {
			return state.setIn(['status', 'isFetching', 'byIds'], true);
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
			return state.mergeIn(
				['status', 'isFetching', 'byId'],
				new Map().set(String(action.id), true),
			);
		}
		case ActionTypes.RECEIVE_PRODUCT: {
			const { productJson } = action;
			const {variants} = productJson;
			const discountedFuturesExpiryDate =  ProductUtils.getDiscountedFuturesExpiryDate(variants);
			const modifiedProductJSON = {...productJson};
			modifiedProductJSON.discountedFutureExpiryDate = discountedFuturesExpiryDate;
			const { id } = modifiedProductJSON;
			const productMap = state.get('byId');
			const productObj = new Product(fromJS(modifiedProductJSON));
			return state
				.set('byId', productMap.set(String(id), productObj))
				.mergeIn(
					['status', 'isFetching', 'byId'],
					new Map().set(String(id), false),
				);
		}
		case ActionTypes.RESET_PRODUCT: {
			const { id } = action.payload;
			const product = new Product(
				fromJS({
					id: Number(id),
				}),
			);
			return state.setIn(['byId', String(id)], product);
		}
		default:
			return state;
	}
};

export const similarProductStore = (state = new Map({}), action) => {
	switch (action.type) {
		case ActionTypes.REQUEST_SIMILAR_PRODUCTS: {
			const { id } = action;
			return state.mergeDeep(
				new Map({}).set(
					id,
					new Map({
						productIdList: new List([]),
						isFetching: true,
					}),
				),
			);
		}
		case ActionTypes.RECEIVE_SIMILAR_PRODUCTS: {
			const { id, productIdList } = action;
			const finalProductIdList = Gen.combineUnique(
				state.getIn([id, 'productIdList']),
				productIdList,
			);
			return state.set(
				id,
				new Map({
					productIdList: finalProductIdList,
					isFetching: false,
				}),
			);
		}
		default:
			return state;
	}
};
