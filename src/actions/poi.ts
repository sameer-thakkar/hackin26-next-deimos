import {
	TPOIActionCollectionParam,
	TPOIActionParam,
	TPOIActionTGIDParam,
	TResponse,
} from 'ReduxTypes/poi';

export enum POIActions {
	REQUEST_POI_INFO_BY_ID = 'REQUEST_POI_INFO_BY_ID',
	RECEIVE_POI_INFO_BY_ID = 'RECEIVE_POI_INFO_BY_ID',
	REQUEST_POI_INFO_BY_TGID = 'REQUEST_POI_INFO_BY_TGID',
	RECEIVE_POI_INFO_BY_TGID = 'RECEIVE_POI_INFO_BY_TGID',
	REQUEST_POI_INFO_BY_COLLECTION_ID = 'REQUEST_POI_INFO_BY_COLLECTION_ID',
	RECEIVE_POI_INFO_BY_COLLECTION_ID = 'RECEIVE_POI_INFO_BY_COLLECTION_ID',
}

export const requestPOIInfoById = (
	info: TPOIActionParam,
): { payload: TPOIActionParam; type: POIActions.REQUEST_POI_INFO_BY_ID } => ({
	payload: info,
	type: POIActions.REQUEST_POI_INFO_BY_ID,
});

export const requestPOIInfoByTgId = (
	info: TPOIActionTGIDParam,
): {
	payload: TPOIActionTGIDParam;
	type: POIActions.REQUEST_POI_INFO_BY_TGID;
} => ({
	payload: info,
	type: POIActions.REQUEST_POI_INFO_BY_TGID,
});

export const requestPOIInfoByCollectionId = (
	info: TPOIActionCollectionParam,
): {
	payload: TPOIActionCollectionParam;
	type: POIActions.REQUEST_POI_INFO_BY_COLLECTION_ID;
} => ({
	payload: info,
	type: POIActions.REQUEST_POI_INFO_BY_COLLECTION_ID,
});

export const receivePOIInfoById = (
	info: TPOIActionParam & { response: TResponse },
): {
	payload: TPOIActionParam & { response: TResponse };
	type: POIActions.RECEIVE_POI_INFO_BY_ID;
} => ({
	payload: info,
	type: POIActions.RECEIVE_POI_INFO_BY_ID,
});

export const receivePOIInfoByTgId = (
	info: TPOIActionTGIDParam & { response: TResponse },
): {
	payload: TPOIActionTGIDParam & { response: TResponse };
	type: POIActions.RECEIVE_POI_INFO_BY_TGID;
} => ({
	payload: info,
	type: POIActions.RECEIVE_POI_INFO_BY_TGID,
});

export const receivePOIInfoByCollectionId = (
	info: TPOIActionCollectionParam & { response: TResponse },
): {
	payload: TPOIActionCollectionParam & { response: TResponse };
	type: POIActions.RECEIVE_POI_INFO_BY_COLLECTION_ID;
} => ({
	payload: info,
	type: POIActions.RECEIVE_POI_INFO_BY_COLLECTION_ID,
});
