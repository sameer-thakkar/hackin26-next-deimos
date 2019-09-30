import ServerUtils from './serverUtils';
import { serveError, serveStore } from './serveResponse';
import mapErrToResponse from './mapErrToResponse';
import { renderErrorPage, renderStore } from './renderPage';

// Error-handling middleware always takes four arguments.
// You must provide four arguments to identify it as an error-handling middleware function.
// Even if you don’t need to use the next object, you must specify it to maintain the signature.
// Otherwise, the next object will be interpreted as regular middleware and will fail to handle errors

const errorHandler = () => (err, req, res, next) => {
	mapErrToResponse(res, err)
		.then(() => renderErrorPage(req, res))
		.then(() => serveError(req, res))
		.then(() => renderStore(req, res))
		.then(() => serveStore(req, res))
		.then(() => {
			if (res.locals.statusCode >= 500) {
				ServerUtils.logger.error(
					'errorHandler',
					req.url,
					err.name,
					err.message,
					err.type,
					err.errno,
					err.code,
					err.statusCode,
				);
				ServerUtils.logger.error(err.stack);
				next(err);
			}
		})
		.catch(error => next(error));
};

export default errorHandler;
