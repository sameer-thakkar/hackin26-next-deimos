/* Node Modules */
import 'isomorphic-fetch';
import resolveResponse from './resolveResponse';

/*Utils */
import { isProductionEnvironment } from 'Utils/envUtils';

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
					}] - ${source} - ${JSON.stringify(options)}`,
				);
			}
			return resolveResponse(response);
		})
		.catch(err => Promise.reject(err));
};

export default fetchWrapper;
