// @ts-nocheck
import { fromJS } from 'immutable';
import { ActionTypes } from 'Actions/actions';
import { CollectionByIdStoreType } from 'ReduxTypes/collections';

const initialState: CollectionByIdStoreType = fromJS({
	byId: fromJS({}),
	byCardIds: fromJS({}),
	byCityCode: fromJS({}),
	status: fromJS({}),
});

export const collectionsStore = (state = initialState, action) => {
	switch (action.type) {
		case ActionTypes.REQUEST_COLLECTIONS_DATA_BY_ID: {
			const { collectionId } = action;
			return state.mergeIn(
				['status'],
				fromJS({
					[collectionId]: true,
				}),
			);
		}
		case ActionTypes.RECEIVE_COLLECTIONS_DATA_BY_ID: {
			const { data, collectionId } = action;
			return state.mergeIn(
				['byId'],
				fromJS({
					[collectionId]: {
						...data,
					},
				}),
			);
		}
		case ActionTypes.REQUEST_COLLECTIONS_DATA_BY_CITY_CODE: {
			const { cityCode } = action;
			return state.mergeIn(
				['status'],
				fromJS({
					[cityCode]: true,
				}),
			);
		}
		case ActionTypes.RECEIVE_COLLECTIONS_DATA_BY_CITY_CODE: {
			const { data, cityCode } = action;
			return state.mergeDeepIn(
				['byCityCode'],
				fromJS({
					[cityCode]: data,
				}),
			);
		}
		case ActionTypes.RECEIVE_COLLECTIONS_CARD_DATA_BY_ID: {
			const { data, collectionId } = action;
			return state.mergeIn(
				['byCardIds'],
				fromJS({
					[collectionId]: {
						...data,
					},
				}),
			);
		}
		default:
			return state;
	}
};
