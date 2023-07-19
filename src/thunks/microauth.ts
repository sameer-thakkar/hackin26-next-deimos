import { getUserEmailFromUserFields } from 'Utils/bookingUtils';
import { getPostRequest } from 'Utils/fetchUtils';
import fetch from 'Utils/fetchWrapper';
import {
	enableCheckoutTokenization,
	fetchPaymentToken,
} from 'Utils/paymentUtils';
import { getApiBaseUrl } from 'Utils/urlUtils';

import { setBookingStage } from 'Actions/booking';
import {
	handleMicroauthAttemptFailure,
	setMicroauthDetails,
	setMicroauthResponseData,
} from 'Actions/microauth';

import { BOOKING_FLOW_STAGE, MICROAUTH_STATUS } from 'Constants/constants';

export const initiateMicroauth = (
	data: any,
	bookingRequest: any,
	paymentToken: any,
) => {
	const { paymentTransactionId } = data;
	const {
		paymentGateway,
		booking: { userFields },
	} = bookingRequest;
	const { issuer_country, token, name, bin, last4 } = paymentToken;
	const email = getUserEmailFromUserFields({ userFields });
	const paymentDetails = {
		token,
		country: issuer_country,
		cardHolderName: name,
		cardFirst6: bin,
		cardLast4: last4,
	};
	const microauthCreationData = {
		email,
		paymentDetails,
		paymentGatewayCode: paymentGateway,
		paymentTransactionId,
	};
	const request = getPostRequest(microauthCreationData);
	return fetch(`${getApiBaseUrl()}/api/v1/microauth/`, request)
		.then(response => response.json())
		.then(json => Promise.resolve(json))
		.catch(err => Promise.reject(err));
};

export const enterMicroauthFlow = ({
	dispatch,
	json,
	bookingRequest,
	id,
}: any) => {
	enableCheckoutTokenization(bookingRequest);
	fetchPaymentToken(bookingRequest)
		.then((paymentToken: any) =>
			initiateMicroauth(json, bookingRequest, paymentToken),
		)
		.then((res: any) => {
			dispatch(
				setBookingStage({ id, stage: BOOKING_FLOW_STAGE.MICROAUTH }),
			);
			dispatch(setMicroauthDetails({ id, microauthDetails: res }));
		})
		.catch(() =>
			dispatch(
				setBookingStage({ id, stage: BOOKING_FLOW_STAGE.CONFIRMATION }),
			),
		);
};

export const verifyMicroauth =
	({ id, microauthTransactionId, microauthRequest, callback }: any) =>
	(dispatch: any) => {
		const request = getPostRequest(microauthRequest);
		return fetch(
			`${getApiBaseUrl()}/api/v1/microauth/${microauthTransactionId}/verify`,
			request,
		)
			.then(response => response.json())
			.then(json => Promise.resolve(json))
			.then(res => {
				dispatch(setMicroauthResponseData(id, res));
				if (!res.success) {
					dispatch(
						handleMicroauthAttemptFailure({
							id,
							status: MICROAUTH_STATUS.FAILED,
						}),
					);
				}
			})
			.catch(err => callback(err));
	};
