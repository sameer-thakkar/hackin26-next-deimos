import { notify } from 'Components/common/notify';

import { getLocationObjectFromRouter } from 'Utils/urlUtils';

import { fetchItineraryDetails } from 'Thunks/itinerary';
import { verifyMicroauth } from 'Thunks/microauth';
import { resetBookingStore, setBookingStage } from 'Actions/booking';
import { changeMicroauthStatus } from 'Actions/microauth';

import { BOOKING_FLOW_STAGE, MICROAUTH_SOURCE } from 'Constants/constants';

import { trackEvent } from './analytics';
import {
	bookingFlowReplace,
	isFirstVisitToSecureLink,
	resetBookingFlow,
} from './bookingFlowUtils';
import { getMicroauthDetails } from './bookingUtils';
import {
	getBooking,
	getCurrenciesMap,
	getItineraryProductId,
	getPricing,
	getProduct,
} from './stateUtils';

export const changeStageToMicroauth = (id: any, changeStage: any) => {
	changeStage({ id, stage: BOOKING_FLOW_STAGE.MICROAUTH });
};

/**
 eventProps: {
	eventName,
	microauthId,
	amountEntered (Not sent with Microauth Initiated event)
}
 */
// @ts-expect-error TS(7031): Binding element 'booking' implicitly has an 'any' ... Remove this comment to see the full error message
export const sendMicroauthEvent = ({ booking, ...eventProps }) => {
	const { bookingId, itineraryDetails, stage } = booking;
	const source = isFirstVisitToSecureLink({ itineraryDetails, stage })
		? MICROAUTH_SOURCE.BOOKING
		: MICROAUTH_SOURCE.EMAIL;
	// @ts-expect-error TS(2345): Argument of type '{ bookingId: any; source: string... Remove this comment to see the full error message
	trackEvent({
		bookingId,
		source,
		...eventProps,
	});
};

export const scrollToInfoSection = () => {
	const infoSectionNode = document.querySelector('.info-section');
	// @ts-expect-error TS(2531): Object is possibly 'null'.
	infoSectionNode.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

export const shakeInputFieldWrapper = () => {
	const inputFieldValidatedWrapper = document.querySelector(
		'.input-field-validated-wrapper',
	);
	// @ts-expect-error TS(2531): Object is possibly 'null'.
	inputFieldValidatedWrapper.classList.add('shake');
	setTimeout(
		// @ts-expect-error TS(2531): Object is possibly 'null'.
		() => inputFieldValidatedWrapper.classList.remove('shake'),
		1000,
	);
};

export const initiateVerification = (
	id: any,
	amount: any,
	verifyAmount: any,
	callback: any,
	microauthDetails: any,
) => {
	const { id: microauthTransactionId } = microauthDetails;
	const microauthRequest = {
		verificationAmount: amount,
	};
	verifyAmount({ id, microauthTransactionId, microauthRequest, callback });
};

export const handleBookingStage = ({
	booking,
	pricing,
	params,
	location,
	resetStore,
	setStage,
}: any) => {
	const { lang, piid } = params;
	const { id } = booking;
	const { id: microauthTransactionId } = getMicroauthDetails(booking);
	if (microauthTransactionId) {
		changeStageToMicroauth(id, setStage);
		if (location.pathname.includes('/book/')) {
			const stage = BOOKING_FLOW_STAGE.MICROAUTH;
			bookingFlowReplace({
				lang,
				stage,
				key: piid,
			});
		}
	} else {
		notify.show('Invalid Link', 'error', 3000);
		resetStore({ id });
		resetBookingFlow({ id, lang, pricing });
	}
};

export const mapStateToProps = (state: any, ownProps: any) => {
	const { query: params, pathname, asPath } = ownProps.router;
	const location = getLocationObjectFromRouter(params, pathname, asPath);
	const id = getItineraryProductId(state, params.piid);

	return {
		params,
		location,
		product: getProduct(state, id),
		pricing: getPricing(state, id),
		booking: getBooking(state, id),
		currenciesMap: getCurrenciesMap(state),
	};
};

export const mapDispatchToProps = {
	resetBookingStore,
	fetchItineraryDetails,
	setBookingStage,
	verifyMicroauth,
	changeMicroauthStatus,
};
