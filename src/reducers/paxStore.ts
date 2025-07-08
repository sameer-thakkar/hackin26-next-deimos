import type { RootStateOrAny } from 'react-redux';

import type {
	PaxType,
	PaxTypes,
	PaxTypesAction,
	PaxTypesState,
} from 'ReduxTypes/paxStore';
import {
	FETCH_PAX_TYPES_FAILURE,
	FETCH_PAX_TYPES_REQUEST,
	FETCH_PAX_TYPES_SUCCESS,
	SET_PAX_TYPES,
} from 'ReduxTypes/paxStore';

// Reducer
const initialState: PaxTypesState = {
	isFetching: false,
	paxTypes: {},
};

export const paxTypesReducer = (
	state = initialState,
	action: PaxTypesAction,
): PaxTypesState => {
	switch (action.type) {
		case FETCH_PAX_TYPES_REQUEST:
			return {
				...state,
				isFetching: true,
			};
		case FETCH_PAX_TYPES_SUCCESS:
			return {
				...state,
				isFetching: false,
				paxTypes: 'payload' in action ? action.payload : {},
			};
		case FETCH_PAX_TYPES_FAILURE:
			return {
				...state,
				isFetching: false,
			};
		case SET_PAX_TYPES:
			return {
				...state,
				paxTypes: 'payload' in action ? action.payload : {},
			};
		default:
			return state;
	}
};

// Selectors
export const getPaxType = (
	state: RootStateOrAny,
	paxCode: string,
): PaxType | undefined => state.paxStore.paxTypes[paxCode];
export const getIsFetching = (state: RootStateOrAny): boolean =>
	state.paxStore.isFetching;
export const getAllPaxTypes = (state: RootStateOrAny): PaxTypes | undefined =>
	state.paxStore.paxTypes;
