/*Utils */
import { isProductionEnvironment } from 'Utils/envUtils';

import { store } from 'Store/configureStore';
import { getExperiments } from 'Reducers/experiments';

import { LOG_CATEGORIES, LOG_LEVELS } from 'Constants/constants';

import { sendCoralogixLog } from './coralogix/log';
import { trackEvent } from './analytics';
import { addUkExtraChargeExperimentHeaders } from './fetchUtils';
import resolveResponse from './resolveResponse';

const FETCH_PARAMS = {
	credentials: 'include',
	referrerPolicy: 'no-referrer-when-downgrade',
};

const HSID_HEADER = 'X-H-SID';

// Convert Headers instance, HeadersInit, or plain object to a plain object
const headersToObject = (
	headers: HeadersInit | Record<string, string> | undefined,
): Record<string, string> => {
	if (!headers) return {};
	if (headers instanceof Headers) {
		return Object.fromEntries(headers.entries());
	}
	if (Array.isArray(headers)) {
		return Object.fromEntries(headers);
	}
	return headers as Record<string, string>;
};

const TRAILING_SLASH_SOURCES = [
	'api.headout.com',
	'api.test-headout.com',
	'headout.com/api',
	'test-headout.com/api',
	process.env.NEXT_PUBLIC_API_BASE_URL_INTERNAL,
	process.env.API_BASE_URL_INTERNAL,
];

const addTrailingSlash = (url?: string) => {
	const host = typeof window !== 'undefined' ? window.location.host : '';
	if (url && TRAILING_SLASH_SOURCES.some(domain => url.includes(domain!))) {
		const [path, query] = url.split('?');
		let finalUrl = path.endsWith('/') ? path : `${path}/`;
		if (query) finalUrl += `?${query}`;

		return finalUrl;
	}

	return url;
};

const fetchWrapper = (
	source?: string,
	{ hsid, ...options }: Record<string, any> = {},
) => {
	const sourceWithTrailingSlash = addTrailingSlash(source);

	const reqHeaders: Record<string, string> = {
		...headersToObject(options?.headers),
		...(hsid && {
			[HSID_HEADER]: hsid,
		}),
	};

	// Add UK Extra Charge experiment headers (price transparency + country code)
	try {
		const state = store?.getState?.();
		const experiments = state ? getExperiments(state) : undefined;
		addUkExtraChargeExperimentHeaders(reqHeaders, experiments, state);
	} catch {
		// Silently fail — don't break API requests if experiment parsing fails
	}

	if (Object.keys(reqHeaders).length) {
		options.headers = reqHeaders;
	}

	return fetch(
		// @ts-expect-error TS(2769): No overload matches this call.
		sourceWithTrailingSlash,
		Object.assign({}, FETCH_PARAMS, options),
	)
		.then(async response => {
			return resolveResponse(response);
		})
		.catch(error => {
			const errorDetails = {
				url: sourceWithTrailingSlash,
				...(error instanceof TypeError
					? { type: 'Network error', message: error?.message }
					: error),
			};

			if (typeof window !== 'undefined' && error instanceof TypeError) {
				trackEvent({
					eventName: 'Potential Cors Error',
					category: 'API',
					metaData: errorDetails,
				});
			}

			if (error.status >= 400 && isProductionEnvironment()) {
				sendCoralogixLog({
					title: `Error fetching data`,
					severity: LOG_LEVELS.ERROR as any,
					methodName: 'fetchWrapper',
					metaData: errorDetails,
					category: LOG_CATEGORIES.API_ERROR,
				});
			}
			return Promise.reject(error);
		});
};

export default fetchWrapper;
