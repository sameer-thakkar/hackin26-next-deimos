import React from 'react';
import Error from 'next/error';

const redirect = (redirectUrl, permanently = false) => {
	const error = new Error(
		`moved ${permanently ? 'permanently ' : ''}to ${redirectUrl}`,
	);
	error.statusCode = permanently ? 301 : 303;
	error.redirectUrl = redirectUrl;
	return error;
};

// Redundant method, can we merged with renderError
const notFound = (msg) => {
	const error = new Error(msg);
	error.statusCode = 404;
	return error;
};

const renderError = (res, statusCode) => {
	if (res) {
		res.statusCode = 404;
		const error = new Error('NOT FOUND');
		error.statusCode = 404;
		return error;
	}
	return <Error statusCode={statusCode} />;
};

const ErrorCode = (pageStatusCode, APIServerStatusCode) => {
	const sanitizedPageStatusCode =
		pageStatusCode && pageStatusCode < 400 ? null : pageStatusCode;
	const sanitizedAPIStatusCode =
		APIServerStatusCode && APIServerStatusCode < 400
			? null
			: APIServerStatusCode;
	return sanitizedPageStatusCode || sanitizedAPIStatusCode;
};

export { redirect, notFound, renderError, ErrorCode };
