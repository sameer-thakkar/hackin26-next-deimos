import fetch from 'Utils/fetchWrapper';

import { PAYMENT_POLLING_STATE } from 'Constants/constants';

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
}: {
	failPaymentStatusCb: () => Promise<void> | void;
	successPaymentStatusCb: () => Promise<void> | void;
	secureId: string;
	maxPollingAttempts?: number;
	pollingInterval?: number;
}) => {
	let pollingCount = 0;

	// Define the polling function
	const poll = async (): Promise<void> => {
		pollingCount++;

		try {
			const paymentStatusResponse = await getPaymentStatus(secureId);
			const { pollingState, data } = await paymentStatusResponse;

			if (pollingState === PAYMENT_POLLING_STATE.STOP) {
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
				return failPaymentStatusCb();
			}
		} catch (error) {
			return failPaymentStatusCb();
		}
	};

	await poll();
};
