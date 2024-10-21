import { notify } from 'Components/common/notify';

import {
	isComboVariant,
	isExternalSeatmapProduct,
} from 'Utils/bookingFlowUtils';
import { getBreakupRequest, getComboBreakupRequest } from 'Utils/bookingUtils';
import { sendCoralogixLog } from 'Utils/coralogix/log';
import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import { getBaseRequestOptions, getPostRequest } from 'Utils/fetchUtils';
import fetch from 'Utils/fetchWrapper';
import { getStackTrace, log } from 'Utils/logUtils';
import { getSeatmapBookingDetails } from 'Utils/seatmapUtils';
import { getBreakup, getProduct, getSandboxID } from 'Utils/stateUtils';
import { getApiBaseUrl } from 'Utils/urlUtils';

import { decrementAPICount, incrementAPICount } from 'Actions/apiCount';
import {
	fetchedBreakup,
	fetchingBreakup,
	setPromoCodeError,
} from 'Actions/breakup';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';
import { setThunkErrorByCategory } from 'Actions/thunkErrors';

import {
	COUPON_ERROR,
	CUSTOM_HEADER,
	THUNK_ERROR_CODES,
	THUNK_ERROR_TYPES,
	TOURID_WITH_FEES,
} from 'Constants/constants';
import { EXPERIMENT_NAMES } from 'Constants/experiments';

export const fetchBreakup =
	({
		id,
		booking,
		pricing,
		applyingPromo = true,
		shouldShowErrorToast = true,
		fetchBreakupForAllBookings = false,
	}: {
		id: number;
		booking: any;
		pricing: any;
		applyingPromo?: boolean;
		isComboUpsell?: boolean;
		shouldShowErrorToast?: boolean;
		fetchBreakupForAllBookings?: boolean;
	}) =>
	(dispatch: any, getState: () => any) => {
		const promoCode = booking?.promoObject?.promoCode;
		const { selectedVariantId, selectedTourId } = booking;
		const isCombo = isComboVariant(pricing, selectedVariantId);
		const hsid = getSandboxID(getState());
		const shouldRemoveBookingFeesExperimentResolution =
			getABTestingVariantBySandboxId(
				EXPERIMENT_NAMES.REMOVE_BOOKING_FEES_EXPERIMENT,
				hsid,
				true,
			)?.toUpperCase();

		const timestamp = new Date().getTime();
		dispatch(fetchingBreakup({ id, promoCode, timestamp }));

		const product = getProduct(getState(), id);
		const breakup = getBreakup(getState());

		const isExternalSeatmap = isExternalSeatmapProduct(product);

		const state = getState();

		const breakupRequest = isCombo
			? getComboBreakupRequest({
					booking,
					pricing,
					applyingPromo,
					breakup,
			  })
			: getBreakupRequest({
					id,
					bookings: state.bookings,
					productIdPricingMap: state.pricingStore.byProductId,
					applyingPromo,
					isExternalSeatmap,
					breakup,
					fetchBreakupForAllBookings,
			  });

		if (!breakupRequest) return;

		if (!breakupRequest?.variantBookingBreakupRequestList?.[0]?.variantId) {
			const trace = getStackTrace();
			sendCoralogixLog({
				title: 'BreakupAPI-variantId-missing',
				severity: 'WARNING',
				metaData: {
					request: breakupRequest,
					trace,
				},
			});
		}

		const baseRequest = getPostRequest(breakupRequest, {
			...(TOURID_WITH_FEES.includes(Number(selectedTourId)) && {
				[CUSTOM_HEADER.HEADOUT_FEES]:
					shouldRemoveBookingFeesExperimentResolution,
			}),
		});
		dispatch(incrementAPICount());
		const request = getBaseRequestOptions(state, baseRequest);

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
							err: err?.title === COUPON_ERROR.TITLE ? err : null,
						}),
					);
				}
				log(err);
				if (shouldShowErrorToast) {
					notify.showNetworkError(err);
				}
				dispatch(decrementAPICount());
			});
	};

export const fetchSeatmapBreakup =
	// @ts-expect-error TS(7031): Binding element 'id' implicitly has an 'any' type.


		({ id, booking, pricing, shouldShowErrorToast = true }) =>
		(dispatch: any, getState: any) => {
			const promoCode = booking?.promoObject?.promoCode;
			const timestamp = new Date().getTime();

			dispatch(fetchingBreakup({ id, promoCode, timestamp }));
			const { selectedVariantId } = booking;

			const state = getState();
			const bookingDetails = getSeatmapBookingDetails({
				booking,
				breakup: state?.breakupStore?.breakupResponse,
				pricing,
				applyingPromo: true,
			});
			const baseRequest = getPostRequest(bookingDetails);
			const request = getBaseRequestOptions(state, baseRequest);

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
							err: err?.title === COUPON_ERROR.TITLE ? err : null,
						}),
					);
					dispatch(setAPIServerAPIStatus(url, err.status));
					log(err);
					dispatch(decrementAPICount());
					if (shouldShowErrorToast) {
						notify.showNetworkError(err);
					}
				});
		};
