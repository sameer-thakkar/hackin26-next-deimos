import type {
	fetchPaxTypesFailure,
	fetchPaxTypesRequest,
	fetchPaxTypesSuccess,
	setPaxTypes,
} from 'Actions/paxStore';

export interface PaxType {
	displayName: string;
	languageCode: string;
	code: string;
	displayNamePlural: string;
}

export interface PaxTypesState {
	isFetching: boolean;
	paxTypes: Record<string, PaxType>;
}

export type PaxTypes = Record<string, PaxType>;

// Action Types
export const FETCH_PAX_TYPES_REQUEST = 'FETCH_PAX_TYPES_REQUEST';
export const FETCH_PAX_TYPES_SUCCESS = 'FETCH_PAX_TYPES_SUCCESS';
export const FETCH_PAX_TYPES_FAILURE = 'FETCH_PAX_TYPES_FAILURE';
export const SET_PAX_TYPES = 'SET_PAX_TYPES';

export type PaxTypesAction =
	| ReturnType<typeof fetchPaxTypesRequest>
	| ReturnType<typeof fetchPaxTypesSuccess>
	| ReturnType<typeof fetchPaxTypesFailure>
	| ReturnType<typeof setPaxTypes>;
