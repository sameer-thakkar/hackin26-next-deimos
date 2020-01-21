const serveCriticalResponse = (req, res) => {
	const { statusCode, htmlHead } = res.locals;
	// ServerUtils.logger.info('serveCriticalResponse-statusCode: ', statusCode);
	res.status(statusCode);
	res.set({
		'Content-Type': 'text/html',
		'X-Accel-Buffering': 'no',
	});
	res.write(htmlHead);
	res.locals.sentHead = true; // eslint-disable-line no-param-reassign
	return Promise.resolve();
};

const serveResponse = (req, res) => {
	const { statusCode, htmlBody } = res.locals;
	if (statusCode === 200) {
		res.status(200);
		res.write(htmlBody, 'utf8', () => res.end());
	} else {
		res.status(statusCode);
		res.end();
	}
	return Promise.resolve();
};

/**
 * Serves the error
 */
const serveError = (req, res) => {
	const {
		statusCode,
		htmlHead,
		htmlError,
		redirectUrl,
		sentHead,
	} = res.locals;
	if (statusCode === 301 || statusCode === 302 || statusCode === 303) {
		res.redirect(statusCode, redirectUrl);
		return Promise.resolve();
	}
	if (!sentHead) {
		res.status(statusCode);
		res.write(htmlHead);
	}
	res.write(htmlError, 'utf8', () => res.end());
	return Promise.resolve();
};

export { serveResponse, serveCriticalResponse, serveError };
