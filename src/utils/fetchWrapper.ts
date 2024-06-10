import { sendLog } from 'Server/logger';

/*Utils */
import { isProductionEnvironment } from 'Utils/envUtils';

import { LOG_CATEGORIES } from 'Constants/constants';

import resolveResponse from './resolveResponse';

const FETCH_PARAMS = {
	credentials: 'include',
	referrerPolicy: 'no-referrer-when-downgrade',
};

const fetchWrapper = (source?: string, options = {}) => {
	if (source) {
		const [path, query] = source.split('?');
		source = path.endsWith('/') ? path : `${path}/`;
		if (query) source += `?${query}`;
	}

	// @ts-expect-error TS(2769): No overload matches this call.
	return fetch(source, Object.assign({}, FETCH_PARAMS, options))
		.then(async response => {
			return resolveResponse(response);
		})
		.catch(async errJSON => {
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
				// logClientMessages(
				// 	`[API REQUEST FAILED] [${
				// 		errJSON.status
				// 	}] - [client error] -${JSON.stringify(
				// 		errJSON.message,
				// 	)} - Request - ${source} - ${JSON.stringify(options)}`,
				// );
			}
			return Promise.reject(errJSON);
		});
};

export default fetchWrapper;
