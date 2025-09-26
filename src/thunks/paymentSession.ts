import { notify } from 'Components/common/notify';
import { loadCheckoutFlowWebComponents } from 'Components/common/paymentFields/loadCheckoutFlowWebSdk';

import { sendException } from 'Utils/coralogix/log';
import { getApiLanguageParameter } from 'Utils/fetchUtils';
import fetch from 'Utils/fetchWrapper';
import { error } from 'Utils/logUtils';
import { hasCheckoutFlowSDKEnabled } from 'Utils/stateUtils';
import { getApiBaseUrl, getStringifiedQueryFromObject } from 'Utils/urlUtils';

import {
	setPaymentSessionFailure,
	setPaymentSessionRequest,
	setPaymentSessionSuccess,
} from 'Actions/paymentSession';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';

import type { TPaymentMethod } from 'Constants/constants';
import { CUSTOM_HEADER, LOG_CATEGORIES } from 'Constants/constants';

export const fetchPaymentSession =
	({
		paymentMethods,
		lang = 'en',
		signal,
		cleanupHandler,
	}: {
		paymentMethods?: TPaymentMethod[];
		lang?: string;
		signal?: AbortSignal;
		cleanupHandler?: () => void;
	}) =>
	async (dispatch: (...args: any[]) => void, getState: any) => {
		const state = getState();

		// Only proceed if checkout flow SDK is enabled
		if (!hasCheckoutFlowSDKEnabled(state) || !paymentMethods) {
			return;
		}

		const baseUrl = `${getApiBaseUrl()}/api/v1/payment/session`;
		const langParam = getApiLanguageParameter(lang);

		const query = {
			paymentMethods: paymentMethods.join(','),
		};

		const url = `${baseUrl}?${getStringifiedQueryFromObject(query, {
			sort: false,
			arrayFormat: 'comma',
		})}${langParam}`;

		const customHeaders = new Headers();
		customHeaders.append('Content-Type', 'application/json');

		if (typeof window !== 'undefined') {
			customHeaders.append(CUSTOM_HEADER.ORIGIN, window.location.origin);
		}

		// Dispatch request action
		dispatch(setPaymentSessionRequest({ paymentMethods }));

		return fetch(url, {
			method: 'POST',
			headers: customHeaders,
			signal,
		})
			.then(response => {
				if (!response.ok) {
					throw new Error(
						`HTTP ${response.status}: ${response.statusText}`,
					);
				}
				return response.json();
			})
			.then(json => {
				// Check if response has the new structure with sessionData
				if (!json.sessionData || !json.sessionData.id) {
					sendException({
						exception: 'payment session api - missing session ID',
						hint: {
							extra: {
								query,
								url,
								response: json,
								customHeaders,
								paymentMethods,
							},
						},
						title: 'payment session api - missing session ID',
						categoty: LOG_CATEGORIES.API_ERROR,
						methodName: 'fetchPaymentSession',
					});
					throw new Error('Invalid response: missing session ID');
				}

				// Extract session data from the new response structure
				const sessionData = json.sessionData;

				dispatch(setPaymentSessionSuccess(sessionData));
				return sessionData;
			})
			.catch(err => {
				const errorData = {
					message: err.message || 'Failed to create payment session',
					status: err.status,
				};

				dispatch(setPaymentSessionFailure(errorData));
				dispatch(setAPIServerAPIStatus(url, err.status));

				sendException({
					exception: 'payment session api error',
					hint: {
						extra: {
							query,
							url,
							customHeaders,
							paymentMethods,
							error: err.message,
						},
					},
					title: 'payment session api error',
					categoty: LOG_CATEGORIES.API_ERROR,
					methodName: 'fetchPaymentSession',
				});

				error('An error occurred while creating payment session', err);
				notify.showNetworkError(err);

				throw err;
			})
			.finally(() => {
				cleanupHandler?.();
			});
	};

interface FetchPaymentSessionForFlowMethodsParams {
	dispatch: (...args: any[]) => void;
	supportedPaymentMethods: any[];
	lang: string;
	signal?: AbortSignal;
}

export const fetchPaymentSessionForFlowMethods = ({
	dispatch,
	supportedPaymentMethods,
	lang,
	signal,
}: FetchPaymentSessionForFlowMethodsParams) => {
	const flowPaymentMethods = supportedPaymentMethods
		.filter(
			method =>
				method.paymentGatewayType === 'CHECKOUT' &&
				method.metadata?.sdkType === 'FLOW',
		)
		.map(method => method.paymentMethod);

	if (flowPaymentMethods.length > 0) {
		loadCheckoutFlowWebComponents({});
		dispatch(
			fetchPaymentSession({
				paymentMethods: flowPaymentMethods,
				lang,
				signal,
				cleanupHandler: undefined, // Don't call cleanup twice
			}),
		);
	}
};
