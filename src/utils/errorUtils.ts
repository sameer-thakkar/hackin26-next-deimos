/**
 * Extracts a meaningful error message from various error formats
 * @param error - The original error object
 * @param formattedError - A formatted/processed error object that may contain message or error properties
 * @returns A string error message, with fallbacks to ensure a message is always returned
 */
export const getGoogleLoginErrorMessage = (
	error: any,
	formattedError: any,
): string => {
	return (
		error?.error ||
		formattedError?.message ||
		formattedError?.error ||
		JSON.stringify(formattedError) ||
		'Unknown error'
	);
};

/**
 * Extracts a meaningful error message from Apple login errors
 * @param error - The Apple login error object
 * @returns A string error message
 */
export const getAppleLoginErrorMessage = (error: any): string => {
	return (
		error?.error ||
		error?.message ||
		JSON.stringify(error) ||
		'Unknown error'
	);
};

export const isAbortError = (err: unknown): boolean =>
	err instanceof DOMException && err.name === 'AbortError';
