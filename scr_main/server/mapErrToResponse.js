const mapErrToResponse = (res, err = {}) => {
	/* eslint-disable no-param-reassign */
	res.locals.statusCode = err.statusCode || 500;
	res.locals.err = err;
	if (err.redirectUrl) {
		res.locals.redirectUrl = err.redirectUrl;
	}
	/* eslint-enable no-param-reassign */
	return Promise.resolve();
};

export default mapErrToResponse;
