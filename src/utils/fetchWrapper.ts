import { sendLog } from 'Server/logger';

import { isProductionEnvironment } from 'Utils/envUtils';
import { generateCompositeAbortSignal } from 'Utils/fetchUtils';
import { logClientMessages } from 'Utils/logUtils';
import resolveResponse from 'Utils/resolveResponse';

import { LOG_CATEGORIES } from 'Constants/constants';

const FETCH_PARAMS = {
	credentials: 'include',
	referrerPolicy: 'no-referrer-when-downgrade',
};

const DEFAULT_GET_TIMEOUT = 10_000;

const fetchWrapper = (
	source: RequestInfo,
	options: RequestInit & {
		timeoutOverrideMs?: number;
		dontTimeout?: boolean;
	} = {},
): Promise<Response> => {
	let timeoutId: any = null;
	if (
		(options.method === 'GET' || !options.method) &&
		typeof window === 'undefined' &&
		!options.dontTimeout
	) {
		const controller = new AbortController();
		const timeout = options.timeoutOverrideMs ?? DEFAULT_GET_TIMEOUT;

		timeoutId = setTimeout(() => {
			controller.abort();
			if (isProductionEnvironment()) {
				sendLog({
					level: 'ERROR',
					message: {
						url: source,
						message: 'API Timed Out',
						timeout,
						category: LOG_CATEGORIES.API_ERROR,
					},
				});
			}
		}, timeout);

		const allSignals = [controller.signal];
		if (options.signal) allSignals.push(options.signal);

		options.signal = generateCompositeAbortSignal(allSignals);
	}

	return fetch(source, Object.assign({}, FETCH_PARAMS, options))
		.then(response => {
			if (timeoutId) clearTimeout(timeoutId);
			return response;
		})
		.then(async response => {
			return resolveResponse(response);
		})
		.catch(async errJSON => {
			if (errJSON?.type === 'aborted') {
				errJSON.status = 504;
			}
			if (timeoutId) clearTimeout(timeoutId);
			if (
				errJSON.status >= 400 &&
				typeof process !== 'undefined' &&
				!process.browser &&
				isProductionEnvironment()
			) {
				sendLog({
					err: errJSON,
					category: LOG_CATEGORIES.API_ERROR,
				});
			} else if (errJSON.status >= 400 && isProductionEnvironment()) {
				logClientMessages(
					`[API REQUEST FAILED] [${
						errJSON.status
					}] - [client error] -${JSON.stringify(
						errJSON.message,
					)} - Request - ${source} - ${JSON.stringify(options)}`,
				);
			}
			return Promise.reject(errJSON);
		});
};

export default fetchWrapper;
