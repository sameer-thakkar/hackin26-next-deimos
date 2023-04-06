import { notify } from 'Components/common/notify';

import { isComboVariant } from 'Utils/bookingFlowUtils';
import {
	getBreakupRequest,
	getComboBreakupRequest,
	updateBookingDateTimezone,
} from 'Utils/bookingUtils';
import { getPostRequest } from 'Utils/fetchUtils';
import fetch from 'Utils/fetchWrapper';
import { log } from 'Utils/logUtils';
import { getSeatmapBookingDetails } from 'Utils/seatmapUtils';
import {
	getCurrentCityTimeZone,
	getOriginalPricingObject,
	isDigitalExperienceCity as isDigitalExperienceCityfromStateUtils,
} from 'Utils/stateUtils';
import { getApiBaseUrl } from 'Utils/urlUtils';

import { decrementAPICount, incrementAPICount } from 'Actions/apiCount';
import {
	fetchedBreakup,
	fetchingBreakup,
	setPromoCodeError,
} from 'Actions/breakup';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';
import { setThunkErrorByCategory } from 'Actions/thunkErrors';

import { THUNK_ERROR_CODES, THUNK_ERROR_TYPES } from 'Constants/constants';

export const fetchBreakup =
	// @ts-expect-error TS(7031): Binding element 'id' implicitly has an 'any' type.


		({ id, booking, pricing, applyingPromo = true }) =>
		(dispatch: any, getState: any) => {
			const promoCode = booking?.promoObject?.promoCode;
			const { selectedVariantId } = booking;
			const isCombo = isComboVariant(pricing, selectedVariantId);
			const timestamp = new Date().getTime();
			dispatch(fetchingBreakup({ id, promoCode, timestamp }));
			const isDigitalExperienceCity =
				isDigitalExperienceCityfromStateUtils(getState());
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
			// @ts-expect-error TS(2345): Argument of type '{ booking: any; pricing: any; ap... Remove this comment to see the full error message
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
	// @ts-expect-error TS(7031): Binding element 'id' implicitly has an 'any' type.


		({ id, booking, pricing }) =>
		(dispatch: any) => {
			const promoCode = booking?.promoObject?.promoCode;
			const timestamp = new Date().getTime();

			dispatch(fetchingBreakup({ id, promoCode, timestamp }));
			const { selectedVariantId } = booking;
			// @ts-expect-error TS(2345): Argument of type '{ booking: any; pricing: any; ap... Remove this comment to see the full error message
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
