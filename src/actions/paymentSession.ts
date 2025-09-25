import { ActionTypes } from 'Actions/actions';

import type { TPaymentMethod } from 'Constants/constants';

export interface PaymentSessionData {
	id: string;
	payment_session_token: string;
	payment_session_secret: string;
}

export interface PaymentSessionRequest {
	paymentMethods?: TPaymentMethod[];
}

export interface PaymentSessionError {
	message: string;
	status?: number;
}

export const setPaymentSessionRequest = (request: PaymentSessionRequest) => ({
	type: ActionTypes.SET_PAYMENT_SESSION_REQUEST,
	payload: {
		request,
	},
});

export const setPaymentSessionSuccess = (sessionData: PaymentSessionData) => ({
	type: ActionTypes.SET_PAYMENT_SESSION_SUCCESS,
	payload: {
		sessionData,
	},
});

export const setPaymentSessionFailure = (error: PaymentSessionError) => ({
	type: ActionTypes.SET_PAYMENT_SESSION_FAILURE,
	payload: {
		error,
	},
});
