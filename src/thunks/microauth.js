import { fromJS } from 'immutable';
import { getPostRequest } from 'Utils/fetchUtils';
import fetch from 'Utils/fetchWrapper';
import { getApiBaseUrl } from 'Utils/urlUtils';
import MicroauthCreation from 'Models/microauth/microauthCreation';
import {
	changeMicroauthStatus,
	handleMicroauthAttemptFailure,
	setMicroauthDetails,
	setMicroauthResponseData,
} from 'Actions/microauth';
import { fetchPaymentToken } from 'Utils/paymentUtils';
import { setBookingStage } from 'Actions/booking';
import { BOOKING_FLOW_STAGE, MICROAUTH_STATUS } from 'Constants/constants';
import { getUserEmailFromUserFields } from 'Utils/bookingUtils';
import CardDetails from 'Models/AMBooking/cardDetails';

export const initiateMicroauth = (data, bookingRequest, paymentToken) => {
	const { paymentTransactionId } = data;
	const {
		paymentGateway,
		paymentCard,
		booking: { userFields },
	} = bookingRequest;
	const { cardNumber } = paymentCard;
	const email = getUserEmailFromUserFields({ userFields });
	const paymentDetails = new CardDetails(
		fromJS({
			token: paymentToken.token,
			country: paymentToken.country,
			cardHolderName: paymentToken.cardHolderName,
			cardFirst6: cardNumber.substr(0, 6),
			cardFirst8: cardNumber.substr(0, 8),
			cardLast4: cardNumber.substr(cardNumber.length - 4),
		}),
	);
	const microauthCreationData = new MicroauthCreation(
		fromJS({
			email,
			paymentDetails,
			paymentGatewayCode: paymentGateway,
			paymentTransactionId,
		}),
	);
	const request = getPostRequest(microauthCreationData);
	return fetch(`${getApiBaseUrl()}/api/v1/microauth/`, request)
		.then(response => response.json())
		.then(json => Promise.resolve(json))
		.catch(err => Promise.reject(err));
};

export const enterMicroauthFlow = ({ dispatch, json, bookingRequest, id }) => {
	dispatch(setBookingStage({ id, stage: BOOKING_FLOW_STAGE.MICROAUTH }));
	fetchPaymentToken(bookingRequest)
		.then(paymentToken =>
			initiateMicroauth(json, bookingRequest, paymentToken),
		)
		.then(res =>
			dispatch(setMicroauthDetails({ id, microauthDetails: res })),
		)
		.catch(() =>
			dispatch(
				changeMicroauthStatus({ id, status: MICROAUTH_STATUS.FAILED }),
			),
		);
};

export const verifyMicroauth = ({
	id,
	microauthTransactionId,
	microauthRequest,
	callback,
}) => dispatch => {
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
