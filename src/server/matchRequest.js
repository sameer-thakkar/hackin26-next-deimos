import { match } from 'react-router';
import {
	BOOKING_FLOW_TOP_LEVEL_ROUTES,
	DEVICE_TYPE,
} from 'Constants/constants';
import deviceTypeFromRequest from './deviceTypeFromRequest';
import { redirect } from './errors';
import desktopRoutes from '../store/desktopRoutes';
import mobileRoutes from '../store/mobileRoutes';
import ServerUtils from './serverUtils';

/* eslint-disable consistent-return */

/**
 * Matches the request to components in the react routes
 * @param req request object
 * @param res response object
 * @return Promise that resolves to input object with the renderProps(see react-router)
 */
const matchRequest = (req, res) =>
	new Promise((resolve, reject) => {
		const deviceType = deviceTypeFromRequest(req);
		const routes =
			deviceType === DEVICE_TYPE.MOBILE ? mobileRoutes : desktopRoutes;
		const location = req.url;
		try {
			decodeURIComponent(req.url);
		} catch (err) {
			ServerUtils.logger.error(`Malformed URI - ${location}`);
			ServerUtils.logger.error(err);
			return reject(redirect('/'));
		}
		if (
			!BOOKING_FLOW_TOP_LEVEL_ROUTES.some(route =>
				req.path.includes(`/${route}/`),
			)
		) {
			if (req.hostname.startsWith('book.')) {
				return reject(
					redirect(`http://${req.hostname.replace('book.', 'www.')}`),
				);
			}
			if (req.hostname.startsWith('barcelonapass.')) {
				return reject(redirect('https://www.barcelonapass.com/'));
			}
		}
		match({ routes, location }, (err, redirectLocation, renderProps) => {
			if (err) {
				return reject(err);
			}
			if (redirectLocation) {
				ServerUtils.logger.warn('redirect URL: ', redirectLocation);
				return reject(redirect(redirectLocation));
			}
			res.locals.renderProps = renderProps;
			res.locals.deviceType = deviceType;
			return resolve();
		});
	});

export default matchRequest;
