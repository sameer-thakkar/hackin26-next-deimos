import type { PaxType } from 'ReduxTypes/paxStore';
import {
	FETCH_PAX_TYPES_FAILURE,
	FETCH_PAX_TYPES_REQUEST,
	FETCH_PAX_TYPES_SUCCESS,
	SET_PAX_TYPES,
} from 'ReduxTypes/paxStore';

export const fetchPaxTypesRequest = () => ({
	type: FETCH_PAX_TYPES_REQUEST,
});

export const fetchPaxTypesSuccess = (paxTypes: Record<string, PaxType>) => ({
	type: FETCH_PAX_TYPES_SUCCESS,
	payload: paxTypes,
});

export const fetchPaxTypesFailure = () => ({
	type: FETCH_PAX_TYPES_FAILURE as typeof FETCH_PAX_TYPES_FAILURE,
});

export const setPaxTypes = (paxTypes: Record<string, PaxType>) => ({
	type: SET_PAX_TYPES,
	payload: paxTypes,
});
