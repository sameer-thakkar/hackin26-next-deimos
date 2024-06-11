import { notify } from 'Components/common/notify';

import {
	isComboVariant,
	isExternalSeatmapProduct,
} from 'Utils/bookingFlowUtils';
import {
	getAirportTransfersBreakupPayload,
	getBreakupRequest,
	getComboBreakupRequest,
} from 'Utils/bookingUtils';
import { getBaseRequestOptions, getPostRequest } from 'Utils/fetchUtils';
import fetch from 'Utils/fetchWrapper';
import { log } from 'Utils/logUtils';
import { getSeatmapBookingDetails } from 'Utils/seatmapUtils';
import { getProduct } from 'Utils/stateUtils';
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
	BOOKING_FLOW_TYPE,
	COUPON_ERROR,
	THUNK_ERROR_CODES,
	THUNK_ERROR_TYPES,
} from 'Constants/constants';

export const fetchBreakup =
	({
		id,
		booking,
		pricing,
		applyingPromo = true,
		shouldShowErrorToast = true,
	}: {
		id: number;
		booking: any;
		pricing: any;
		applyingPromo?: boolean;
		isComboUpsell?: boolean;
		shouldShowErrorToast?: boolean;
	}) =>
	(dispatch: any, getState: () => any) => {
		const promoCode = booking?.promoObject?.promoCode;
		const { selectedVariantId } = booking;
		const isCombo = isComboVariant(pricing, selectedVariantId);

		const timestamp = new Date().getTime();
		dispatch(fetchingBreakup({ id, promoCode, timestamp }));

		const product = getProduct(getState(), id);

		const isPrivateAirportTransferFlow =
			product.flowType === BOOKING_FLOW_TYPE.PRIVATE_AIRPORT_TRANSFER;

		const isExternalSeatmap = isExternalSeatmapProduct(product);

		const getRequestObj = isCombo
			? getComboBreakupRequest
			: getBreakupRequest;

		const breakupRequest = isPrivateAirportTransferFlow
			? // @ts-expect-error TS(2345): Argument of type '{ booking: any; pricing: any; ap... Remove this comment to see the full error message
			  getAirportTransfersBreakupPayload({
					booking,
					pricing,
					// airportTransferData:
					// 	getState().airportTransfersBookingDataStore,
			  })
			: // @ts-expect-error TS(2345): Argument of type '{ booking: any; pricing: any; ap... Remove this comment to see the full error message
			  getRequestObj({
					booking,
					pricing,
					applyingPromo,
					isExternalSeatmap,
			  });

		if (!breakupRequest) return;

		const baseRequest = getPostRequest(breakupRequest);
		dispatch(incrementAPICount());
		const request = getBaseRequestOptions(getState(), baseRequest);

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
			const bookingDetails = getSeatmapBookingDetails({
				booking,
				pricing,
				applyingPromo: true,
			});
			const baseRequest = getPostRequest(bookingDetails);
			const request = getBaseRequestOptions(getState(), baseRequest);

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
