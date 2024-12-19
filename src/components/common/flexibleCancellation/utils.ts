import type { Booking } from 'src/types/booking';
import type { BreakupResponse } from 'src/types/breakup';
import type { Pricing } from 'src/types/pricing';

import { getBreakupRequest } from 'Utils/bookingUtils';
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
}: {
	id: number;
	booking: Booking;
	breakup: BreakupResponse;
	pricing: Pricing;
	deviceStore: any;
	promoStore: any;
	insuranceConfigs: TInsuranceConfig[];
	abortController?: AbortController;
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
}: {
	booking: Booking;
	pricing: Pricing;
	breakup: BreakupResponse;
	insuranceConfigs: TInsuranceConfig[];
	deviceStore: any;
	promoStore: any;
	abortController?: AbortController;
}) => {
	const bookingDetails = getSeatmapBookingDetails({
		booking,
		breakup,
		pricing,
		applyingPromo: true,
		insuranceConfigs,
		flexiCancellationOptInOverride: true,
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
