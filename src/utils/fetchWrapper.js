/* Node Modules */
import 'isomorphic-fetch';
import resolveResponse from './resolveResponse';

/*Utils */
import { isProductionEnvironment } from 'Utils/envUtils';
import { logClientMessages } from './logUtils';
import { sendLog } from 'Server/logger';
import { LOG_CATEGORIES } from 'Constants/constants';

const FETCH_PARAMS = {
	credentials: 'include',
	referrerPolicy: 'no-referrer-when-downgrade',
};

const fetchWrapper = (source, options = {}) => {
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
