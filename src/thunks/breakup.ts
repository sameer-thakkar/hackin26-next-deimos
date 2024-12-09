import type { RootStateOrAny } from 'react-redux';

import { notify } from 'Components/common/notify';

import {
	isComboVariant,
	isExternalSeatmapProduct,
} from 'Utils/bookingFlowUtils';
import { getBreakupRequest, getComboBreakupRequest } from 'Utils/bookingUtils';
import { sendCoralogixLog } from 'Utils/coralogix/log';
import { getBaseRequestOptions, getPostRequest } from 'Utils/fetchUtils';
import fetch from 'Utils/fetchWrapper';
import { getStackTrace, log } from 'Utils/logUtils';
import { getSeatmapBookingDetails } from 'Utils/seatmapUtils';
import { getBreakup, getProduct } from 'Utils/stateUtils';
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
	THUNK_ERROR_CODES,
	THUNK_ERROR_TYPES,
} from 'Constants/constants';

export const triggerBreakupRequest = async (
	breakupRequestObject: Exclude<ReturnType<typeof getBreakupRequest>, null> &
		Exclude<ReturnType<typeof getComboBreakupRequest>, null>,
	state: RootStateOrAny,
) => {
	const baseRequest = getPostRequest(breakupRequestObject);
	const request = getBaseRequestOptions(state, baseRequest);

	const response = await fetch(
		`${getApiBaseUrl()}/api/v5/booking/breakup/`,
		request,
	);

	return response.json();
};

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
		const { selectedVariantId } = booking;
		const isCombo = isComboVariant(pricing, selectedVariantId);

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

		dispatch(incrementAPICount());

		return triggerBreakupRequest(breakupRequest, state)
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
					sendCoralogixLog({
						title: 'Seatmap breakup API failure',
						severity: 'WARNING',
						metaData: {
							error: err,
							request,
						},
					});
				});
		};
