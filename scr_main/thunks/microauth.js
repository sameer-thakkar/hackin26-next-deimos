import { fromJS } from 'immutable';
import { getPostRequest } from 'Utils/fetchUtils';
import fetch from 'Utils/fetchWrapper';
import UrlUtils from 'Utils/urlUtils';
import MicroauthCreation from 'Models/microauth/microauthCreation';
import PaymentDetails from 'Models/AMBooking/paymentDetails';
import {
	changeMicroauthStatus,
	handleMicroauthAttemptFailure,
	setMicroauthDetails,
	setMicroauthResponseData,
} from 'Actions/microauth';
import PaymentUtils from 'Utils/paymentUtils';
import { setBookingStage } from 'Actions/booking';
import { BOOKING_FLOW_STAGE, MICROAUTH_STATUS } from 'Constants/constants';
import BookingUtils from 'Utils/bookingUtils';

export const initiateMicroauth = (
	data,
	bookingRequest,
	paymentToken,
	paymentInfo,
) => {
	const { paymentTransactionId } = data;
	const modifiedBookingRequest = PaymentUtils.getModifiedBookingRequest(
		bookingRequest,
		paymentInfo,
	);
	const { paymentGateway, paymentCard, booking } = modifiedBookingRequest;
	const { cardNumber } = paymentCard;
	const email = BookingUtils.getUserEmailFromUserFields(booking);
	const paymentDetails = new PaymentDetails(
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
	return fetch(`${UrlUtils.getApiBaseUrl()}/api/v1/microauth/`, request)
		.then(response => response.json())
		.then(json => Promise.resolve(json))
		.catch(err => Promise.reject(err));
};

export const enterMicroauthFlow = ({
	dispatch,
	json,
	bookingRequest,
	paymentInfo,
	id,
}) => {
	dispatch(setBookingStage({ id, stage: BOOKING_FLOW_STAGE.MICROAUTH }));
	PaymentUtils.fetchMicroauthPaymentToken(bookingRequest, paymentInfo)
		.then(paymentToken =>
			initiateMicroauth(json, bookingRequest, paymentToken, paymentInfo),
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
		`${UrlUtils.getApiBaseUrl()}/api/v1/microauth/${microauthTransactionId}/verify`,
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
