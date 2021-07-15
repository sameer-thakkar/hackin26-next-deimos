import { List } from 'immutable';
import { ActionTypes } from 'Actions/actions';
import { DATA_SOURCE_TYPE } from 'Constants/constants';

export const requestProducts = ({ productIds }) => ({
	productIds,
	type: ActionTypes.REQUEST_PRODUCTS,
});

export const receiveProducts = ({ productCards }) => ({
	productCards,
	type: ActionTypes.RECEIVE_PRODUCTS,
});

export const requestProduct = ({ id }) => ({
	id,
	type: ActionTypes.REQUEST_PRODUCT,
});

export const receiveProduct = ({ productJson, url }) => ({
	productJson,
	url,
	type: ActionTypes.RECEIVE_PRODUCT,
});

export const requestProductList = ({ cityCode, params }) => ({
	cityCode,
	params,
	type: ActionTypes.REQUEST_PRODUCT_LIST,
});

export const receiveProductList = ({
	cityCode,
	params,
	response,
	nextPage = false,
	dataSource = DATA_SOURCE_TYPE.API,
	url,
}) => {
	const { unFilteredMetaData, pageData, currency } = response;
	const { items } = pageData;
	const productIdList = items.map(item => item.id);
	const metaData = {
		unFilteredMetaData,
		currency,
	};
	return {
		cityCode,
		params,
		metaData,
		pageData,
		nextPage,
		productCards: items,
		productIdList,
		type: ActionTypes.RECEIVE_PRODUCT_LIST,
		receivedAt: Date.now(),
		dataSource,
		url,
	};
};

export const resetProductStore = ({ id }) => ({
	type: ActionTypes.RESET_PRODUCT,
	payload: {
		id: String(id),
	},
});

export const requestSimilarProducts = ({ id }) => ({
	id: String(id),
	type: ActionTypes.REQUEST_SIMILAR_PRODUCTS,
});

export const receiveSimilarProducts = ({ id, items }) => {
	const productIdList = items.map(item => item.id);
	return {
		id: String(id),
		productCards: items,
		productIdList: new List(productIdList),
		type: ActionTypes.RECEIVE_SIMILAR_PRODUCTS,
	};
};
