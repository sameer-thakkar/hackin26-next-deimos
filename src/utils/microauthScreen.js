import { fromJS } from 'immutable';
import { BOOKING_FLOW_STAGE, MICROAUTH_SOURCE } from 'Constants/constants';
import {
	getBookingFlowUrl,
	isFirstVisitToSecureLink,
	resetBookingFlow,
} from './bookingFlowUtils';
import MicroauthRequest from 'Models/microauth/microauthRequest';
import StateUtils from './stateUtils';
import { resetBookingStore, setBookingStage } from 'Actions/booking';
import { fetchItineraryDetails } from 'Thunks/itinerary';
import { changeMicroauthStatus } from 'Actions/microauth';
import { verifyMicroauth } from 'Thunks/microauth';
import Analytics from './analytics';
import BookingUtils from './bookingUtils';
import { browserHistory } from 'react-router';
import { notify } from 'Components/core/common/notify';

const changeStageToMicroauth = (id, changeStage) => {
	changeStage({ id, stage: BOOKING_FLOW_STAGE.MICROAUTH });
};

/**
 eventProps: {
	eventName,
	microauthId,
	amountEntered (Not sent with Microauth Initiated event)
}
 */
const sendMicroauthEvent = ({ booking, ...eventProps }) => {
	const { bookingId: orderId, itineraryDetails, stage } = booking;
	const source = isFirstVisitToSecureLink({ itineraryDetails, stage })
		? MICROAUTH_SOURCE.BOOKING
		: MICROAUTH_SOURCE.EMAIL;
	Analytics.trackEvent({
		orderId,
		source,
		...eventProps,
	});
};

const scrollToInfoSection = () => {
	const infoSectionNode = document.querySelector('.info-section');
	infoSectionNode.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

const shakeInputFieldWrapper = () => {
	const inputFieldValidatedWrapper = document.querySelector(
		'.input-field-validated-wrapper',
	);
	inputFieldValidatedWrapper.classList.add('shake');
	setTimeout(
		() => inputFieldValidatedWrapper.classList.remove('shake'),
		1000,
	);
};

const initiateVerification = (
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

const handleBookingStage = ({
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
			browserHistory.replace(
				getBookingFlowUrl({
					lang,
					stage: BOOKING_FLOW_STAGE.MICROAUTH,
					key: piid,
				}),
			);
		}
	} else {
		notify.show('Invalid Link', 'error', 3000);
		resetStore({ id });
		resetBookingFlow({ id, lang, pricing });
	}
};

const mapStateToProps = (state, ownProps) => {
	const id = StateUtils.getItineraryProductId(state, ownProps.params.piid);
	return {
		product: StateUtils.getProduct(state, id),
		pricing: StateUtils.getPricing(state, id),
		booking: StateUtils.getBooking(state, id),
	};
};

const mapDispatchToProps = {
	resetBookingStore,
	fetchItineraryDetails,
	setBookingStage,
	verifyMicroauth,
	changeMicroauthStatus,
};

export {
	changeStageToMicroauth,
	sendMicroauthEvent,
	scrollToInfoSection,
	shakeInputFieldWrapper,
	initiateVerification,
	handleBookingStage,
	mapStateToProps,
	mapDispatchToProps,
};
