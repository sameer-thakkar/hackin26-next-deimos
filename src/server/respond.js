import {
	serveCriticalResponse,
	serveResponse,
	serveStore,
} from './serveResponse';
import matchRequest from './matchRequest';
import { renderCriticalPage, renderPage, renderStore } from './renderPage';

/**
 * IMPORTANT : contact @kunal for any change in this file
 */

const respond = () => (req, res, next) => {
	matchRequest(req, res)
		.then(() => renderCriticalPage(req, res))
		.then(() =>
			Promise.all([
				serveCriticalResponse(req, res),
				renderPage(req, res),
			]),
		)
		.then(() =>
			Promise.all([serveResponse(req, res), renderStore(req, res)]),
		)
		.then(() => serveStore(req, res))
		.then(() => next())
		.catch(err => next(err));
};

export default respond;
