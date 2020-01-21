import { serveCriticalResponse, serveResponse } from './serveResponse';
import matchRequest from './matchRequest';
import { renderCriticalPage, renderPage } from './renderPage';

const respond = () => (req, res, next) => {
	matchRequest(req, res)
		.then(() => renderCriticalPage(req, res))
		.then(() =>
			Promise.all([
				serveCriticalResponse(req, res),
				renderPage(req, res),
			]),
		)
		.then(() => serveResponse(req, res))
		.catch(err => next(err));
};

export default respond;
