import { decrementAPICount, incrementAPICount } from 'Actions/apiCount';
import { getPostRequest } from 'Utils/fetchUtils';
import { THUNK_ERROR_CODES, THUNK_ERROR_TYPES } from 'Constants/constants';
import fetch from 'Utils/fetchWrapper';
import { log } from 'Utils/logUtils';
import { getApiBaseUrl } from 'Utils/urlUtils';
import {
	getBreakupRequest,
	getComboBreakupRequest,
	updateBookingDateTimezone,
} from 'Utils/bookingUtils';
import { notify } from 'Components/common/notify';
import { getSeatmapBookingDetails } from 'Utils/seatmapUtils';
import {
	fetchedBreakup,
	fetchingBreakup,
	setPromoCodeError,
} from 'Actions/breakup';
import { setThunkErrorByCategory } from 'Actions/thunkErrors';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';
import {
	getCurrentCityTimeZone,
	getOriginalPricingObject,
	isDigitalExperienceCity as isDigitalExperienceCityfromStateUtils,
} from 'Utils/stateUtils';
import { isComboVariant } from 'Utils/bookingFlowUtils';

export const fetchBreakup =
	({ id, booking, pricing, applyingPromo = true }) =>
	(dispatch, getState) => {
		const promoCode = booking?.promoObject?.promoCode;
		const { selectedVariantId } = booking;
		const isCombo = isComboVariant(pricing, selectedVariantId);
		const timestamp = new Date().getTime();
		dispatch(fetchingBreakup({ id, promoCode, timestamp }));
		const isDigitalExperienceCity = isDigitalExperienceCityfromStateUtils(
			getState(),
		);
		const originalTimezone = getCurrentCityTimeZone(getState());
		const finalBooking = isDigitalExperienceCity
			? updateBookingDateTimezone({
					booking,
					targetTimezone: originalTimezone,
			  })
			: booking;
		const finalPricing = isDigitalExperienceCity
			? getOriginalPricingObject(getState(), id)
			: pricing;
		const getRequestObj = isCombo
			? getComboBreakupRequest
			: getBreakupRequest;
		const breakupRequest = getRequestObj({
			booking: finalBooking,
			pricing: finalPricing,
			applyingPromo,
		});

		if (!breakupRequest) return;

		const request = getPostRequest(breakupRequest);
		dispatch(incrementAPICount());

		return fetch(`${getApiBaseUrl()}/api/v5/booking/breakup/`, request)
			.then(response => response.json())
			.then(json => {
				dispatch(decrementAPICount());
				dispatch(
					fetchedBreakup({
						id,
						couponCode: promoCode,
						json,
						selectedVariantId,
						timestamp,
					}),
				);
			})
			.catch(err => {
				if (err.code === 'CAL-0120') {
					dispatch(
						setThunkErrorByCategory(
							THUNK_ERROR_TYPES.CHECKOUT_PAGE,
							THUNK_ERROR_CODES.INVENTORY_EXPIRED,
						),
					);
				} else {
					dispatch(
						setPromoCodeError({
							id,
							variantId: selectedVariantId,
							err: err?.title === 'Coupon Error' ? err : null,
						}),
					);
				}
				log(err);
				notify.showNetworkError(err);
				dispatch(decrementAPICount());
			});
	};

export const fetchSeatmapBreakup =
	({ id, booking, pricing }) =>
	dispatch => {
		const promoCode = booking?.promoObject?.promoCode;
		const timestamp = new Date().getTime();

		dispatch(fetchingBreakup({ id, promoCode, timestamp }));
		const { selectedVariantId } = booking;
		const bookingDetails = getSeatmapBookingDetails({
			booking,
			pricing,
			applyingPromo: true,
		});
		const request = getPostRequest(bookingDetails);

		dispatch(incrementAPICount());
		const url = `${getApiBaseUrl()}/api/v4/booking/breakup/`;
		return fetch(url, request)
			.then(response => response.json())
			.then(json => {
				dispatch(decrementAPICount());
				dispatch(
					fetchedBreakup({
						id,
						couponCode: promoCode,
						json,
						selectedVariantId,
						timestamp,
					}),
				);
			})
			.catch(err => {
				dispatch(
					setPromoCodeError({
						id,
						variantId: selectedVariantId,
						err: null,
					}),
				);
				dispatch(setAPIServerAPIStatus(url, err.status));
				log(err);
				dispatch(decrementAPICount());
				notify.showNetworkError(err);
			});
	};
