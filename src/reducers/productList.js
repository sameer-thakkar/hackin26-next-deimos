import { fromJS, Map } from 'immutable';
import { ActionTypes } from 'Actions/actions';
import { DATA_SOURCE_TYPE } from 'Constants/constants';
import { combineUnique } from 'Utils/gen';

export const productList = (state = new Map({}), action) => {
	switch (action.type) {
		case ActionTypes.REQUEST_PRODUCT_LIST: {
			const { cityCode, params } = action;
			const map = new Map({ isFetching: true });
			return state.updateIn([cityCode, params], x =>
				x ? x.merge(map) : map,
			);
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
						state.getIn([cityCode, params, 'productIdList']) || [],
						productIdList,
				  )
				: productIdList;

			const partialMap = fromJS({
				metaData,
				lastUpdatedPageInfo,
				productIdList: finalProductIdList,
				receivedAt,
				isFetching: !(dataSource === DATA_SOURCE_TYPE.API),
			});

			return state.setIn([cityCode, params], partialMap);
		}
		default:
			return state;
	}
};
