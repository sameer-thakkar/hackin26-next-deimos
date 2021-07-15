import { ActionTypes } from 'Actions/actions';
import {
	CollectionByIdActionTypes,
	CollectionByCityCodeActionTypes,
	CollectionCardByIdActionTypes,
} from 'ReduxTypes/collections';

export const requestCollectionById = (
	id: number,
): CollectionByIdActionTypes => ({
	type: ActionTypes.REQUEST_COLLECTIONS_DATA_BY_ID,
	collectionId: id,
});

export const receiveCollectionById = (
	id: number,
	data: object,
	url: string,
): CollectionByIdActionTypes => ({
	type: ActionTypes.RECEIVE_COLLECTIONS_DATA_BY_ID,
	collectionId: id,
	data,
	url,
});

export const requestCollectionByCityCode = (
	cityCode: string,
): CollectionByCityCodeActionTypes => ({
	type: ActionTypes.REQUEST_COLLECTIONS_DATA_BY_CITY_CODE,
	cityCode,
});

export const receiveCollectionByCityCode = (
	cityCode: string,
	data: object,
	url: string,
): CollectionByCityCodeActionTypes => ({
	type: ActionTypes.RECEIVE_COLLECTIONS_DATA_BY_CITY_CODE,
	cityCode,
	data,
	url,
});

export const receiveCollectionCardById = (
	id: number,
	data: object,
): CollectionCardByIdActionTypes => ({
	type: ActionTypes.RECEIVE_COLLECTIONS_CARD_DATA_BY_ID,
	collectionId: id,
	data,
});
