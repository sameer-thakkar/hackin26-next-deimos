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

type TPaxSelectorState = {
	paxStore: PaxTypesState;
};

// Selectors
const getPaxType = (
	state: TPaxSelectorState,
	paxCode: string,
): PaxType | undefined => state.paxStore.paxTypes[paxCode];
const getIsFetching = (state: TPaxSelectorState): boolean =>
	state.paxStore.isFetching;
export const getAllPaxTypes = (
	state: TPaxSelectorState,
): PaxTypes | undefined => state.paxStore.paxTypes;
