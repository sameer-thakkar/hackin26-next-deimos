import type { Booking } from 'src/types/booking';
import type { BreakupResponse } from 'src/types/breakup';
import type { Pricing } from 'src/types/pricing';

import { getBreakupRequest } from 'Utils/bookingUtils';
import { pricePaybleDiscountTypes } from 'Utils/breakupUtils';
import { getBaseRequestOptions, getPostRequest } from 'Utils/fetchUtils';
import { getSeatmapBookingDetails } from 'Utils/seatmapUtils';
import { getApiBaseUrl } from 'Utils/urlUtils';

import { triggerBreakupRequest } from 'Thunks/breakup';

import type { TInsuranceConfig } from './types';

export const getBreakupJson = async ({
	id,
	booking,
	breakup,
	pricing,
	deviceStore,
	promoStore,
	insuranceConfigs,
	abortController,
	cardBin,
}: {
	id: number;
	booking: Booking;
	breakup: BreakupResponse;
	pricing: Pricing;
	deviceStore: any;
	promoStore: any;
	insuranceConfigs: TInsuranceConfig[];
	abortController?: AbortController;
	cardBin?: string;
}) => {
	const breakupRequest = getBreakupRequest({
		id,
		bookings: {
			[id]: booking,
		},
		productIdPricingMap: { [id]: pricing },
		breakup,
		fetchBreakupForAllBookings: false,
		insuranceConfigs,
		flexiCancellationOptInOverride: true,
		cardBin,
	});

	if (!breakupRequest) return null;
	try {
		const response = await triggerBreakupRequest(
			breakupRequest,
			{
				deviceStore,
				promoStore,
			},
			abortController,
		);
		return response;
	} catch (error) {
		// console.log(error);
		return null;
	}
};

export const extractCancellationInsurancePremium = (
	breakupResponse: any,
): number | null => {
	const breakupList =
		breakupResponse?.priceBreakup?.variantBookingPriceBreakupList?.[0]
			?.bookingPriceBreakupList?.[0]?.pricePayableBreakup;

	if (!breakupList) return null;

	const extraCharges = breakupList.find(
		(breakup: any) =>
			breakup.type === 'EXTRA_CHARGES' &&
			breakup.breakupDetails.some(
				(detail: any) => detail.name === 'Cancellation Insurance',
			),
	);

	if (!extraCharges) return null;

	const insuranceDetail = extraCharges.breakupDetails.find(
		(detail: any) => detail.name === 'Cancellation Insurance',
	);

	return insuranceDetail?.value ?? null;
};

export const fetchSeatmapBreakupJSON = async ({
	booking,
	pricing,
	breakup,
	insuranceConfigs,
	deviceStore,
	promoStore,
	abortController,
	cardBin,
}: {
	booking: Booking;
	pricing: Pricing;
	breakup: BreakupResponse;
	insuranceConfigs: TInsuranceConfig[];
	deviceStore: any;
	promoStore: any;
	abortController?: AbortController;
	cardBin?: string;
}) => {
	const bookingDetails = getSeatmapBookingDetails({
		booking,
		breakup,
		pricing,
		applyingPromo: true,
		insuranceConfigs,
		flexiCancellationOptInOverride: true,
		cardBin,
	});

	const baseRequest = getPostRequest(bookingDetails);
	const request = getBaseRequestOptions(
		{ promoStore, deviceStore },
		baseRequest,
	);

	const url = `${getApiBaseUrl()}/api/v4/booking/breakup/`;

	try {
		request.signal = abortController?.signal;

		const response = await fetch(url, request);
		const json = await response.json();
		return json;
	} catch (error) {
		// console.error(error);
		return null;
	}
};

export const extractCancellationInsurancePremiumFromSeatmapBreakup = (
	breakupResponse: BreakupResponse,
): number | null => {
	const extraCharges =
		breakupResponse?.priceBreakup?.pricePayableBreakup?.find(
			item => item.type === 'EXTRA_CHARGES',
		);

	if (!extraCharges || !extraCharges.breakupDetails) {
		return null;
	}

	const cancellationCharge = extraCharges.breakupDetails.find(
		detail => detail.name === 'Cancellation Insurance',
	);

	return cancellationCharge ? cancellationCharge.value : null;
};

export const getInsurableAmountFromSeatmapBreakup = (
	breakupResponse: BreakupResponse,
) => {
	const pricePayableBreakup =
		breakupResponse?.priceBreakup?.pricePayableBreakup;
	const originalPrice = breakupResponse?.priceBreakup?.originalPrice;
	if (!originalPrice) return null;

	const headoutDiscount = pricePayableBreakup?.find(
		item => item.type === pricePaybleDiscountTypes.HEADOUT_DISCOUNT,
	);

	if (!headoutDiscount) return null;

	const headoutDiscountValue = headoutDiscount.value;

	return originalPrice + headoutDiscountValue;
};

export const getInsurableAmount = (breakupResponse: BreakupResponse) => {
	const variantBookingPriceBreakupList =
		breakupResponse?.priceBreakup?.variantBookingPriceBreakupList;
	const originalPrice =
		variantBookingPriceBreakupList?.[0]?.bookingPriceBreakupList?.[0]
			?.originalPrice;
	if (!originalPrice) return null;

	const headoutDiscount =
		variantBookingPriceBreakupList?.[0]?.bookingPriceBreakupList?.[0]?.pricePayableBreakup?.find(
			item => item.type === pricePaybleDiscountTypes.HEADOUT_DISCOUNT,
		);

	if (!headoutDiscount) return null;

	const headoutDiscountValue = headoutDiscount.value;

	return originalPrice + headoutDiscountValue;
};
