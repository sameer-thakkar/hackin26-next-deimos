import { notify } from 'Components/common/notify';

import { isComboVariant } from 'Utils/bookingFlowUtils';
import { getBreakupRequest, getComboBreakupRequest } from 'Utils/bookingUtils';
import { sendCoralogixLog } from 'Utils/coralogix/log';
import { getBaseRequestOptions, getPostRequest } from 'Utils/fetchUtils';
import fetch from 'Utils/fetchWrapper';
import { getStackTrace, log } from 'Utils/logUtils';
import { getSeatmapBookingDetails } from 'Utils/seatmapUtils';
import {
	getBreakup,
	getProduct,
	getProductFeatureFlags,
} from 'Utils/stateUtils';
import { getApiBaseUrl } from 'Utils/urlUtils';

import { decrementAPICount, incrementAPICount } from 'Actions/apiCount';
import { setReserveNowPayLater } from 'Actions/booking';
import {
	fetchedBreakup,
	fetchingBreakup,
	setPromoCodeError,
} from 'Actions/breakup';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';
import { setThunkErrorByCategory } from 'Actions/thunkErrors';
import { getExperiment } from 'Reducers/experiments';
import type { TAppDispatch, TRootState } from 'ReduxTypes/rootState';

import {
	COUPON_ERROR,
	THUNK_ERROR_CODES,
	THUNK_ERROR_TYPES,
} from 'Constants/constants';
import { EXPERIMENT_NAMES } from 'Constants/experiments';

export const triggerBreakupRequest = async (
	breakupRequestObject: Exclude<ReturnType<typeof getBreakupRequest>, null> &
		Exclude<ReturnType<typeof getComboBreakupRequest>, null>,
	state: TRootState,
	abortController?: AbortController,
) => {
	const baseRequest = getPostRequest(breakupRequestObject);
	const request = getBaseRequestOptions(state, baseRequest);

	if (abortController) request.signal = abortController?.signal;

	if (breakupRequestObject?.variantBookingBreakupRequestList?.length) {
		breakupRequestObject.variantBookingBreakupRequestList.forEach(
			element => {
				if (element && !element?.variantId) {
					sendCoralogixLog({
						title: '[ERROR]: variantId missing in breakup request',
						severity: 'ERROR',
						metaData: {
							request: breakupRequestObject,
						},
					});
				}
			},
		);
	}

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
		flexiCancellationOptInOverride = false,
	}: {
		id: number | string;
		booking: any;
		pricing: any;
		applyingPromo?: boolean;
		isComboUpsell?: boolean;
		shouldShowErrorToast?: boolean;
		fetchBreakupForAllBookings?: boolean;
		flexiCancellationOptInOverride?: boolean;
	}) =>
	(dispatch: TAppDispatch, getState: () => TRootState) => {
		const promoCode = booking?.promoObject?.promoCode;
		const { selectedVariantId } = booking;
		const isCombo = isComboVariant(pricing, selectedVariantId);

		const timestamp = new Date().getTime();

		const state = getState();

		const product = getProduct(state, id);
		const breakup = getBreakup(state);

		const isUnderCardCurrencyChargeExperiment = getExperiment(
			state,
			EXPERIMENT_NAMES.CARD_CURRENCY_CHARGE_EXPERIMENT,
		);

		const cardBin = isUnderCardCurrencyChargeExperiment
			? state?.paymentCard?.cardBin
			: undefined;

		const { addOnEnabled, crossSellEnabled } = getProductFeatureFlags(
			state,
			id,
		);

		const insuranceConfigs = product?.insuranceConfigs;

		const breakupRequest = isCombo
			? getComboBreakupRequest({
					booking,
					pricing,
					applyingPromo,
					breakup,
					cardBin,
			  })
			: getBreakupRequest({
					id: Number(id),
					bookings: state.bookings,
					productIdPricingMap: state.pricingStore.byProductId,
					applyingPromo,
					breakup,
					fetchBreakupForAllBookings:
						(addOnEnabled || crossSellEnabled) &&
						fetchBreakupForAllBookings,
					insuranceConfigs,
					cardBin,
					flexiCancellationOptInOverride,
			  });

		if (!breakupRequest) return;
		const variantId =
			breakupRequest?.variantBookingBreakupRequestList?.[0]?.variantId;
		const inventoryTime =
			breakupRequest?.variantBookingBreakupRequestList?.[0]
				?.bookingDetailsList?.[0]?.inventoryTime;

		if (!variantId || !inventoryTime) {
			const trace = getStackTrace();
			sendCoralogixLog({
				title: 'breakupRequest-param-missing',
				severity: 'WARNING',
				metaData: {
					request: breakupRequest,
					trace,
				},
			});

			// DO NOT dispatch breakup API here
			return;
		}

		dispatch(fetchingBreakup({ id, promoCode, timestamp }));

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

				if (!isCombo && json?.priceBreakup?.pricePayable === 0) {
					dispatch(
						setReserveNowPayLater({
							id,
							isReserveNowPayLaterSelected: false,
						}),
					);
				}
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
	({
		id,
		booking,
		pricing,
		shouldShowErrorToast = true,
		fetchBreakupWithInsurance,
	}: {
		id: number;
		booking: any;
		pricing: any;
		shouldShowErrorToast?: boolean;
		fetchBreakupWithInsurance?: boolean;
	}) =>
	(dispatch: TAppDispatch, getState: () => TRootState) => {
		const promoCode = booking?.promoObject?.promoCode;
		const timestamp = new Date().getTime();

		const { selectedVariantId } = booking;

		const state = getState();
		const insuranceConfigs = getProduct(state, id)?.insuranceConfigs;
		const isUnderCardCurrencyChargeExperiment = getExperiment(
			state,
			EXPERIMENT_NAMES.CARD_CURRENCY_CHARGE_EXPERIMENT,
		);

		const bookingDetails = getSeatmapBookingDetails({
			booking,
			breakup: state?.breakupStore?.breakupResponse,
			pricing,
			applyingPromo: true,
			insuranceConfigs,
			flexiCancellationOptInOverride: fetchBreakupWithInsurance,
			cardBin: isUnderCardCurrencyChargeExperiment
				? state?.paymentCard?.cardBin
				: undefined,
		});
		const baseRequest = getPostRequest(bookingDetails);
		const request = getBaseRequestOptions(state, baseRequest);

		const seatInfo = bookingDetails?.seatInfos;

		if (!seatInfo) {
			const trace = getStackTrace();
			sendCoralogixLog({
				title: 'breakupRequest-param-missing',
				severity: 'WARNING',
				metaData: {
					request: bookingDetails,
					trace,
				},
			});

			// DO NOT dispatch breakup API here
			return;
		}

		dispatch(fetchingBreakup({ id, promoCode, timestamp }));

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
				sendCoralogixLog({
					title: 'Seatmap breakup API failure',
					severity: 'WARNING',
					metaData: {
						error: err,
						request,
					},
				});

				if (shouldShowErrorToast) {
					notify.showNetworkError(err);
				}
			});
	};
