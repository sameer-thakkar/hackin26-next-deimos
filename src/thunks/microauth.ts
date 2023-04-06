import { getUserEmailFromUserFields } from 'Utils/bookingUtils';
import { getPostRequest } from 'Utils/fetchUtils';
import fetch from 'Utils/fetchWrapper';
import { fetchPaymentToken } from 'Utils/paymentUtils';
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
		paymentCard,
		booking: { userFields },
	} = bookingRequest;
	const { cardNumber } = paymentCard;
	const email = getUserEmailFromUserFields({ userFields });
	const paymentDetails = {
		token: paymentToken.token,
		country: paymentToken.country,
		cardHolderName: paymentToken.cardHolderName,
		cardFirst6: cardNumber.substr(0, 6),
		cardFirst8: cardNumber.substr(0, 8),
		cardLast4: cardNumber.substr(cardNumber.length - 4),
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

// @ts-expect-error TS(7031): Binding element 'dispatch' implicitly has an 'any'... Remove this comment to see the full error message
export const enterMicroauthFlow = ({ dispatch, json, bookingRequest, id }) => {
	fetchPaymentToken(bookingRequest)
		.then(paymentToken =>
			initiateMicroauth(json, bookingRequest, paymentToken),
		)
		.then(res => {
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
	// @ts-expect-error TS(7031): Binding element 'id' implicitly has an 'any' type.


		({ id, microauthTransactionId, microauthRequest, callback }) =>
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
