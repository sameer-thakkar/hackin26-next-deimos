/**
 * Custom error class for HTTP errors with status codes.
 * Extends native Error to include statusCode and optional redirectUrl.
 */
class HttpError extends Error {
	statusCode: number;
	redirectUrl?: string;

	constructor(message: string, statusCode: number, redirectUrl?: string) {
		super(message);
		this.name = 'HttpError';
		this.statusCode = statusCode;
		this.redirectUrl = redirectUrl;

		// Maintains proper stack trace for where error was thrown (only in V8)
		if (Error.captureStackTrace) {
			Error.captureStackTrace(this, HttpError);
		}
	}
}

const redirect = (redirectUrl: string, permanently = false) => {
	const statusCode = permanently ? 301 : 303;
	return new HttpError(
		`moved ${permanently ? 'permanently ' : ''}to ${redirectUrl}`,
		statusCode,
		redirectUrl,
	);
};

// Redundant method, can we merged with renderError
const notFound = (msg: string) => {
	return new HttpError(msg, 404);
};

/**
 * Return type for renderError function.
 * Consistent shape for both server-side and client-side rendering.
 */
interface RenderErrorResult {
	error: HttpError;
	statusCode: number;
}

/**
 * Renders an error page by returning error props for Next.js page components.
 *
 * This function handles errors consistently across server-side and client-side rendering:
 * - On the server (when `res` exists), it sets the HTTP response status code
 * - On the client (when `res` is undefined), it only creates the error object
 * - Both cases return the same shape: `{ error: HttpError, statusCode: number }`
 *
 * @param {object} res - Next.js response object (available only on server-side)
 * @param {number} statusCode - HTTP status code (e.g., 404, 500) defaults to 500
 * @param {string} [message='Internal Server Error'] - Optional custom error message
 *
 * @returns {RenderErrorResult} Error props to be consumed by page components
 *
 * @example
 * // In getInitialProps - basic usage
 * if (!product) {
 *   return renderError(res, 404);
 * }
 *
 * // With custom error message
 * if (!product) {
 *   return renderError(res, 404, 'Product not found');
 * }
 *
 * // In component render
 * const { error, statusCode } = this.props;
 * if (error) return <Error statusCode={statusCode} error={error} />;
 */
const renderError = (
	res: { statusCode: number } | null | undefined,
	statusCode: number = 500,
	message = 'Internal Server Error',
): RenderErrorResult => {
	const error = new HttpError(message, statusCode);

	if (res) {
		res.statusCode = statusCode;
	}

	if (typeof window === 'undefined' && statusCode >= 500) {
		try {
			const tracer = require('dd-trace');
			const activeSpan = tracer?.scope()?.active();
			if (activeSpan) {
				activeSpan.setTag('error', error);
			} else {
				const span = tracer.startSpan('renderError', {
					tags: {
						error: true,
						'error.message': error.message,
						'error.stack': error.stack,
						'error.type': error.name,
						'http.status_code': statusCode,
					},
				});
				span.finish();
			}
		} catch {
			// dd-trace not available
		}
	}

	return {
		error,
		statusCode,
	};
};

/**
 * Determines the effective status code to use for the response.
 * Prioritizes error codes (>= 400) from API over page status code.
 * Returns the actual status code (including 200s) instead of null.
 */
const getEffectiveStatusCode = (
	pageStatusCode: number | null,
	APIServerStatusCode: number | null,
): number => {
	// If API returned an error, use that
	if (APIServerStatusCode && APIServerStatusCode >= 400) {
		return APIServerStatusCode;
	}

	// Return the page status code (could be 200) or default to 200
	return pageStatusCode ?? 200;
};

export { getEffectiveStatusCode, HttpError, notFound, redirect, renderError };
export type { RenderErrorResult };
