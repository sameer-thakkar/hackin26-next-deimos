import { decrementAPICount, incrementAPICount } from 'Actions/apiCount';
import { getPostRequest } from 'Utils/fetchUtils';
import { THUNK_ERROR_CODES, THUNK_ERROR_TYPES } from 'Constants/constants';
import fetch from 'Utils/fetchWrapper';
import LogUtils from 'Utils/logUtils';
import { getApiBaseUrl } from 'Utils/urlUtils';
import BookingUtils from 'Utils/bookingUtils';
import { notify } from 'Components/common/notify';
import SeatmapUtils from 'Utils/seatmapUtils';
import { fetchedBreakup, fetchingBreakup } from 'Actions/breakup';
import { setThunkErrorByCategory } from 'Actions/thunkErrors';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';
import StateUtils from 'Utils/stateUtils';

export const fetchBreakup = ({
	id,
	booking,
	pricing,
	applyingPromo = true,
}) => (dispatch, getState) => {
	const promoCode = booking.getIn(['promoObject', 'promoCode']);
	dispatch(fetchingBreakup({ id, promoCode }));
	const isDigitalExperienceCity = StateUtils.isDigitalExperienceCity(
		getState(),
	);
	const originalTimezone = StateUtils.getCurrentCityTimeZone(getState());
	const finalBooking = isDigitalExperienceCity
		? BookingUtils.updateBookingDateTimezone({
				booking,
				targetTimezone: originalTimezone,
		  })
		: booking;
	const finalPricing = isDigitalExperienceCity
		? StateUtils.getOriginalPricingObject(getState(), id)
		: pricing;
	const bookingDetails = BookingUtils.getAMBookingDetails({
		booking: finalBooking,
		pricing: finalPricing,
		applyingPromo,
	});
	const request = getPostRequest(bookingDetails);
	dispatch(incrementAPICount());

	return fetch(`${getApiBaseUrl()}/api/v4/booking/breakup?`, request)
		.then(response => response.json())
		.then(json => {
			dispatch(decrementAPICount());
			dispatch(fetchedBreakup({ id, couponCode: promoCode, json }));
		})
		.catch(err => {
			if (err.code === 'CAL-0120') {
				dispatch(
					setThunkErrorByCategory(
						THUNK_ERROR_TYPES.CHECKOUT_PAGE,
						THUNK_ERROR_CODES.INVENTORY_EXPIRED,
					),
				);
			}

			LogUtils.log(err);
			notify.showNetworkError(err);
			dispatch(decrementAPICount());
		});
};

export const fetchSeatmapBreakup = ({ id, booking, pricing }) => dispatch => {
	const promoCode = booking.getIn(['promoObject', 'promoCode']);
	dispatch(fetchingBreakup({ id, promoCode }));
	const bookingDetails = SeatmapUtils.getAMBookingDetails({
		booking,
		pricing,
		applyingPromo: true,
	});
	const request = getPostRequest(bookingDetails);

	dispatch(incrementAPICount());
	const url = `${getApiBaseUrl()}/api/v4/booking/breakup`;
	return fetch(url, request)
		.then(response => response.json())
		.then(json => {
			dispatch(decrementAPICount());
			dispatch(fetchedBreakup({ id, couponCode: promoCode, json }));
		})
		.catch(err => {
			dispatch(setAPIServerAPIStatus(url, err.status));
			LogUtils.log(err);
			dispatch(decrementAPICount());
			notify.showNetworkError(err);
		});
};
