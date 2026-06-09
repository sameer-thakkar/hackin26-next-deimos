import type { ActionTypes } from 'Actions/actions';

import type { TCollectionCardV2 } from './collection';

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
	byId: any;
	byCityCode: any;
	byCityCodeAndSubCategoryId: any;
	byCardIds: any;
	byCardIdsV2: { [id: number]: TCollectionCardV2 };
	byCategoryId: object;
	bySubcategoryId: object;
	byCityCodeAndPersonaId: object;
	similarCollections: Record<number, TCollectionCardV2[]>;
	collectionCitiesRanking: Record<string, number[]>;
	status: any;
};

export type CollectionListStoreType = {
	byCityCode: any;
	byCityCodeAndSubCategoryId: any;
	[params: string]: any;
};
export type ProductsListStoreType = {
	[cityCode: string]: any;
};
interface requestCollectionByCategoryId {
	type: typeof ActionTypes.REQUEST_COLLECTIONS_DATA_BY_CATEGORY_ID;
	cityCode: string;
	categoryId: number;
}

interface receiveCollectionByCategoryId {
	type: typeof ActionTypes.RECEIVE_COLLECTIONS_DATA_BY_CATEGORY_ID;
	cityCode: string;
	categoryId: number;
	data: object;
}

export type CollectionByCategoryIdActionTypes =
	| requestCollectionByCategoryId
	| receiveCollectionByCategoryId;

interface requestCollectionBySubcategoryId {
	type: typeof ActionTypes.REQUEST_COLLECTIONS_DATA_BY_SUBCATEGORY_ID;
	cityCode: string;
	subCategoryId: number;
}

interface receiveCollectionBySubcategoryId {
	type: typeof ActionTypes.RECEIVE_COLLECTIONS_DATA_BY_SUBCATEGORY_ID;
	cityCode: string;
	subCategoryId: number;
	data: object;
}

export type CollectionBySubcategoryIdActionTypes =
	| requestCollectionBySubcategoryId
	| receiveCollectionBySubcategoryId;

interface requestCollectionByPersonaId {
	type: typeof ActionTypes.REQUEST_COLLECTIONS_DATA_BY_PERSONA_ID;
	cityCode: string;
	personaAffinityId: number;
}

interface receiveCollectionByPersonaId {
	type: typeof ActionTypes.RECEIVE_COLLECTIONS_DATA_BY_PERSONA_ID;
	cityCode: string;
	personaAffinityId: number;
	data: object;
}

export type CollectionByPersonaIdActionTypes =
	| requestCollectionByPersonaId
	| receiveCollectionByPersonaId;

export type TSimilarCollectionResponse = {
	result: {
		collectionCards: {
			items: TCollectionCardV2[];
		};
	};
};
