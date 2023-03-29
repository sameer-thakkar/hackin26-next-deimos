import { combineUnique } from 'Utils/gen';

import { ActionTypes } from 'Actions/actions';

import { DATA_SOURCE_TYPE } from 'Constants/constants';

export const productList = (state = {}, action) => {
	switch (action.type) {
		case ActionTypes.REQUEST_PRODUCT_LIST: {
			const { cityCode, params } = action;
			const map = { isFetching: true };
			return {
				...state,
				[cityCode]: {
					...state[cityCode],
					[params]: {
						...state?.[cityCode]?.[params],
						map,
					},
				},
			};
		}
		case ActionTypes.RECEIVE_PRODUCT_LIST: {
			const {
				cityCode,
				params,
				metaData,
				nextPage,
				pageData: lastUpdatedPageInfo,
				productIdList,
				dataSource,
				receivedAt,
			} = action;
			const finalProductIdList = nextPage
				? combineUnique(
						state?.[cityCode]?.[params]?.productIdList || [],
						productIdList,
				  )
				: productIdList;
			const partialMap = {
				metaData,
				lastUpdatedPageInfo,
				productIdList: finalProductIdList,
				receivedAt,
				isFetching: !(dataSource === DATA_SOURCE_TYPE.API),
			};

			return {
				...state,
				[cityCode]: {
					...state[cityCode],
					[params]: partialMap,
				},
			};
		}
		default:
			return state;
	}
};
