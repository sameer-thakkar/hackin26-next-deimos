import type { TSavedCardsResponse } from 'src/types/pricing';

import fetch from 'Utils/fetchWrapper';

import {
	CUSTOM_HEADER,
	PAYMENT_POLLING_STATE,
	type TPaymentMethod,
} from 'Constants/constants';

import { getApiLanguageParameter } from './fetchUtils';
import { trackPollingCompleted } from './paymentUtils';
import { getApiBaseUrl } from './urlUtils';

const delay = (delay: number) =>
	new Promise(resolve => setTimeout(resolve, delay));

const getPaymentStatus = async (secureId: string) => {
	const response = await fetch(
		`${getApiBaseUrl()}/api/v1/itineraries/payment-status?secureId=${secureId}`,
	);
	return response.json();
};

export const pollPaymentStatusService = async ({
	failPaymentStatusCb,
	successPaymentStatusCb,
	secureId,
	maxPollingAttempts = 10, // Max number of polling attempts
	pollingInterval = 3000, // Polling interval in milliseconds
	paymentType,
}: {
	failPaymentStatusCb: () => Promise<void> | void;
	successPaymentStatusCb: () => Promise<void> | void;
	secureId: string;
	maxPollingAttempts?: number;
	pollingInterval?: number;
	paymentType: TPaymentMethod;
}) => {
	let pollingCount = 0;
	const trackCompleted = trackPollingCompleted(paymentType);

	// Define the polling function
	const poll = async (): Promise<void> => {
		pollingCount++;

		try {
			const paymentStatusResponse = await getPaymentStatus(secureId);
			const { pollingState, data } = await paymentStatusResponse;

			if (pollingState === PAYMENT_POLLING_STATE.STOP) {
				trackCompleted();
				if (data?.paymentSuccessful) {
					return successPaymentStatusCb();
				} else {
					return failPaymentStatusCb();
				}
			}

			if (
				pollingState === PAYMENT_POLLING_STATE.CONTINUE &&
				pollingCount < maxPollingAttempts
			) {
				await delay(pollingInterval);
				return poll();
			} else {
				trackCompleted();
				return failPaymentStatusCb();
			}
		} catch (error) {
			trackCompleted();
			return failPaymentStatusCb();
		}
	};

	await poll();
};

// API function to fetch saved cards from the backend.
export async function fetchSavedCardsApi({
	lang = 'en',
}: {
	lang?: string;
}): Promise<TSavedCardsResponse | null> {
	const baseUrl = `${getApiBaseUrl()}/api/v1/payment/saved-cards`;
	const langParam = getApiLanguageParameter(lang);

	const customHeaders = new Headers();
	customHeaders.append(CUSTOM_HEADER.ORIGIN, window.location.origin);

	const url = `${baseUrl}?${langParam}`;

	const response = await fetch(url, { headers: customHeaders });
	if (response.status === 404) {
		return null;
	}
	if (!response.ok) {
		throw new Error(`Saved cards API error - ${response.status}`);
	}
	const json = (await response.json()) as TSavedCardsResponse;
	return json || null;
}
