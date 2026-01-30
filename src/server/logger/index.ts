/* eslint-disable no-console */
import type { LOG_LEVELS } from 'Constants/constants';

interface ILogData {
	level?: keyof typeof LOG_LEVELS;
	message?: string;
	err?: unknown;
	category?: string | null;
}

/**
 * Extracts serializable properties from an Error object.
 * Handles both standard Error and custom errors like HttpError.
 */
const serializeError = (err: Error): Record<string, unknown> => {
	const serialized: Record<string, unknown> = {
		name: err.name,
		message: err.message,
	};

	// Extract custom enumerable properties (like statusCode, redirectUrl from HttpError)
	for (const key of Object.keys(err)) {
		if (key !== 'name' && key !== 'message' && key !== 'stack') {
			serialized[key] = (err as unknown as Record<string, unknown>)[key];
		}
	}

	return serialized;
};

/**
 * Formats error information for logging.
 * Returns a structured text representation including stack trace and custom properties.
 */
const formatErrorForLogging = (err: Error, message?: string): string => {
	const errorMeta = serializeError(err);
	const hasCustomProperties = Object.keys(errorMeta).length > 2; // more than just name & message

	const parts: string[] = [];

	// Include original message if different from error message
	if (message && message !== err.message) {
		parts.push(`Message: ${message}`);
	}

	// Include error details
	parts.push(`Error: ${err.name}: ${err.message}`);

	// Include custom properties (like statusCode from HttpError)
	if (hasCustomProperties) {
		const customProps = { ...errorMeta };
		delete customProps.name;
		delete customProps.message;
		parts.push(`Properties: ${JSON.stringify(customProps)}`);
	}

	// Include stack trace
	if (err.stack) {
		parts.push(`Stack: ${err.stack}`);
	}

	return parts.join('\n');
};

const LOGGING_ENVIRONMENTS = ['production', 'test'];

/**
 * Sends a log entry to the server console.
 * Only logs in production/test environments and only on the server side.
 *
 * The log is output in a structured JSON format that can be parsed by log aggregators
 * like Datadog, which picks up structured console.log output.
 *
 * @example
 * // Basic usage:
 * sendServerLog({ level: 'ERROR', message: 'Something went wrong', category: 'API_ERROR' });
 * // → {"severity":"ERROR","text":"Something went wrong","category":"API_ERROR","timestamp":"..."}
 *
 * @example
 * // With HttpError (custom properties like statusCode are included):
 * sendServerLog({ level: 'WARNING', err: new HttpError('Not found', 404), category: 'PAGE_ERROR' });
 * // → {"severity":"WARNING","text":"Error: HttpError: Not found\nProperties: {\"statusCode\":404}\nStack: ...","category":"PAGE_ERROR","timestamp":"..."}
 */
export const sendServerLog = ({
	level,
	message,
	err,
	category = null,
}: ILogData): void => {
	// Only run on server-side
	if (typeof window !== 'undefined') return;

	// Only log in production/test environments
	const env = process.env.NEXT_PUBLIC_NODE_ENV ?? '';
	if (!LOGGING_ENVIRONMENTS.includes(env)) return;

	let text: string | undefined = message;

	if (err instanceof Error) {
		text = formatErrorForLogging(err, message);
	}

	const log = {
		severity: level,
		text,
		category,
		// Add timestamp for better log correlation
		timestamp: new Date().toISOString(),
	};

	const logString = JSON.stringify(log);

	// Use console.error for error-level logs so dd-trace captures them
	if (level === 'ERROR') {
		console.error(logString);
	} else {
		console.log(logString);
	}
};
