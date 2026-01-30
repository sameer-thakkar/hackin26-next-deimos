import type { HttpError } from 'Server/errors';

import { UNKNOWN_ERROR } from 'Constants/constants';

/**
 * Gets the best available error object for logging.
 * Prioritizes: err (Next.js context) > error (from renderError) > fallback Error
 */
export const getLoggableError = (
	err: Error | undefined,
	error: Error | HttpError | undefined,
	statusCode: number,
): Error => {
	// Prefer Next.js context error if it has a stack trace
	if (err?.stack) {
		return err;
	}

	// Use error from renderError (now always an HttpError instance)
	if (error instanceof Error) {
		return error;
	}

	// Fallback to a new error with status code info
	return new Error(`${UNKNOWN_ERROR} (status: ${statusCode})`);
};
