import { ActionTypes } from 'Actions/actions';
import type {
	PaymentSessionData,
	PaymentSessionError,
	PaymentSessionRequest,
} from 'Actions/paymentSession';

export interface PaymentSessionState {
	isLoading: boolean;
	sessionData: PaymentSessionData | null;
	request: PaymentSessionRequest | null;
	error: PaymentSessionError | null;
}

const initialState: PaymentSessionState = {
	isLoading: false,
	sessionData: null,
	request: null,
	error: null,
};

export const paymentSessionStore = (
	state = initialState,
	action: any,
): PaymentSessionState => {
	switch (action.type) {
		case ActionTypes.SET_PAYMENT_SESSION_REQUEST: {
			const { request } = action.payload;
			return {
				...state,
				isLoading: true,
				request,
				error: null,
			};
		}
		case ActionTypes.SET_PAYMENT_SESSION_SUCCESS: {
			const { sessionData } = action.payload;
			return {
				...state,
				isLoading: false,
				sessionData,
				error: null,
			};
		}
		case ActionTypes.SET_PAYMENT_SESSION_FAILURE: {
			const { error } = action.payload;
			return {
				...state,
				isLoading: false,
				sessionData: null,
				error,
			};
		}
		default:
			return state;
	}
};
