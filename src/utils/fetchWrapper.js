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
			if (
				response.status >= 400 &&
				typeof process !== 'undefined' &&
				!process.browser &&
				isProductionEnvironment()
			) {
				const Papertrail = await import('Server/papertrail');
				Papertrail.default.logError(
					`[API REQUEST FAILED] [${
						response.status
					}] - [server error] - ${source} - ${JSON.stringify(
						options,
					)}`,
				);
			} else if (response.status >= 400 && isProductionEnvironment()) {
				logToPaperTrailFromBrowser(
					`[API REQUEST FAILED] [${
						response.status
					}] - [client error] -${source} - ${JSON.stringify(
						options,
					)}`,
				);
			}
			return resolveResponse(response);
		})
		.catch(err => Promise.reject(err));
};

export default fetchWrapper;
