import { Map } from 'immutable';
import { ActionTypes } from 'Actions/actions';

interface requestCollectionByIdAction {
	type: typeof ActionTypes.REQUEST_COLLECTIONS_DATA_BY_ID;
	collectionId: number;
}

interface receiveCollectionByIdAction {
	type: typeof ActionTypes.RECEIVE_COLLECTIONS_DATA_BY_ID;
	collectionId: number;
	data: object;
	url: string;
}

export type CollectionByIdActionTypes =
	| requestCollectionByIdAction
	| receiveCollectionByIdAction;

interface requestCollectionByCityCodeAction {
	type: typeof ActionTypes.REQUEST_COLLECTIONS_DATA_BY_CITY_CODE;
	cityCode: string;
}

interface receiveCollectionByCityCodeAction {
	type: typeof ActionTypes.RECEIVE_COLLECTIONS_DATA_BY_CITY_CODE;
	cityCode: string;
	data: object;
	url: string;
}

export type CollectionByCityCodeActionTypes =
	| requestCollectionByCityCodeAction
	| receiveCollectionByCityCodeAction;

interface receiveCollectionCardByIdAction {
	type: typeof ActionTypes.RECEIVE_COLLECTIONS_CARD_DATA_BY_ID;
	collectionId: number;
	data: object;
}

export type CollectionCardByIdActionTypes = receiveCollectionCardByIdAction;

export type CollectionByIdStoreType = {
	byId: Map<any, any>;
	byCityCode: Map<any, any>;
	byCardIds: Map<any, any>;
	status: Map<any, any>;
};
