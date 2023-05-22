import { ActionTypes } from 'Actions/actions';

const initialState: { activeModal: string | null } = {
	activeModal: null,
};

export const app = (
	state = initialState,
	action: { type: string; payload: string | null },
) => {
	switch (action.type) {
		case ActionTypes.SET_ACTIVE_MODAL:
			return {
				...state,
				activeModal: action.payload,
			};
		default:
			return state;
	}
};
