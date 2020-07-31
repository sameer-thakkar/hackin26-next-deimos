import { fromJS } from 'immutable';
import { BOOKING_FLOW_STAGE, MICROAUTH_SOURCE } from 'Constants/constants';
import {
	bookingFlowReplace,
	isFirstVisitToSecureLink,
	resetBookingFlow,
} from './bookingFlowUtils';
import MicroauthRequest from 'Models/microauth/microauthRequest';
import StateUtils from './stateUtils';
import { resetBookingStore, setBookingStage } from 'Actions/booking';
import { fetchItineraryDetails } from 'Thunks/itinerary';
import { changeMicroauthStatus } from 'Actions/microauth';
import { verifyMicroauth } from 'Thunks/microauth';
import BookingUtils from './bookingUtils';
import { trackEvent } from './analytics';
import { notify } from 'Components/common/notify';

export const changeStageToMicroauth = (id, changeStage) => {
	changeStage({ id, stage: BOOKING_FLOW_STAGE.MICROAUTH });
};

/**
 eventProps: {
	eventName,
	microauthId,
	amountEntered (Not sent with Microauth Initiated event)
}
 */
export const sendMicroauthEvent = ({ booking, ...eventProps }) => {
	const { bookingId: orderId, itineraryDetails, stage } = booking;
	const source = isFirstVisitToSecureLink({ itineraryDetails, stage })
		? MICROAUTH_SOURCE.BOOKING
		: MICROAUTH_SOURCE.EMAIL;
	trackEvent({
		orderId,
		source,
		...eventProps,
	});
};

export const scrollToInfoSection = () => {
	const infoSectionNode = document.querySelector('.info-section');
	infoSectionNode.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

export const shakeInputFieldWrapper = () => {
	const inputFieldValidatedWrapper = document.querySelector(
		'.input-field-validated-wrapper',
	);
	inputFieldValidatedWrapper.classList.add('shake');
	setTimeout(
		() => inputFieldValidatedWrapper.classList.remove('shake'),
		1000,
	);
};

export const initiateVerification = (
	id,
	amount,
	verifyAmount,
	callback,
	microauthDetails,
) => {
	const { id: microauthTransactionId } = microauthDetails;
	const microauthRequest = new MicroauthRequest(
		fromJS({
			verificationAmount: amount,
		}),
	);
	verifyAmount({ id, microauthTransactionId, microauthRequest, callback });
};

export const handleBookingStage = ({
	booking,
	pricing,
	params,
	location,
	resetStore,
	setStage,
}) => {
	const { lang, piid } = params;
	const { id } = booking;
	const { id: microauthTransactionId } = BookingUtils.getMicroauthDetails(
		booking,
	);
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

export const mapStateToProps = (state, ownProps) => {
	const { query } = ownProps.router;
	const id = StateUtils.getItineraryProductId(state, query.piid);
	return {
		params: query,
		product: StateUtils.getProduct(state, id),
		pricing: StateUtils.getPricing(state, id),
		booking: StateUtils.getBooking(state, id),
	};
};

export const mapDispatchToProps = {
	resetBookingStore,
	fetchItineraryDetails,
	setBookingStage,
	verifyMicroauth,
	changeMicroauthStatus,
};
