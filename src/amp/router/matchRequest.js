import { match } from 'react-router';
import deviceTypeFromRequest from 'Server/deviceTypeFromRequest';
import { redirect } from 'Server/errors';
import mobileRoutes from './routes/mobileRoutes';
import ServerUtils from 'Server/serverUtils';

/**
 * Matches the request to components in the react routes
 * @param req request object
 * @param res response object
 * @return Promise that resolves to input object with the renderProps(see react-router)
 */

const matchRequest = (req, res) =>
	new Promise((resolve, reject) => {
		const deviceType = deviceTypeFromRequest(req);
		const routes = mobileRoutes;
		const location = req.url;
		match({ routes, location }, (err, redirectLocation, renderProps) => {
			ServerUtils.logger.log('renderProps: ', renderProps);
			if (err) {
				return reject(err);
			}

			if (redirectLocation) {
				ServerUtils.logger.warn('redirect URL: ', redirectLocation);
				return reject(redirect(redirectLocation));
			}
			res.locals.renderProps = renderProps; // eslint-disable-line no-param-reassign
			res.locals.deviceType = deviceType; // eslint-disable-line no-param-reassign
			return resolve();
		});
	});
export default matchRequest;
