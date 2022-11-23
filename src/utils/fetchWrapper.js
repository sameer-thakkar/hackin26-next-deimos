/* Node Modules */
import 'isomorphic-fetch';
import resolveResponse from './resolveResponse';

/*Utils */
import { isProductionEnvironment } from 'Utils/envUtils';
import { logToPaperTrailFromBrowser } from './logUtils';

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
				const Papertrail = await import('Server/papertrail');
				Papertrail.default.logError(
					`[API REQUEST FAILED] [${
						errJSON.status
					}] - [server error] - ${JSON.stringify(
						errJSON.message,
					)} - Request - ${source} - ${JSON.stringify(options)}`,
				);
			} else if (errJSON.status >= 400 && isProductionEnvironment()) {
				logToPaperTrailFromBrowser(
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
