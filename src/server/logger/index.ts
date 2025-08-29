/* eslint-disable no-console */
import type { LOG_LEVELS } from 'Constants/constants';

interface ILogData {
	level?: keyof typeof LOG_LEVELS;
	message?: String;
	err?: unknown;
	category?: string | null;
}

export const sendServerLog = async ({
	level,
	message,
	err,
	category = null,
}: ILogData) => {
	if (typeof window !== 'undefined') return;

	let text = message;
	if (err instanceof Error) {
		const stringCustomProperties = JSON.stringify(err, null, 2);
		text = `${
			stringCustomProperties.length > 3 // avoids logging `{}`
				? stringCustomProperties + '\n'
				: ''
		}${err.stack}`;
	}
	// @ts-expect-error TS(2345): Argument of type 'string | undefined' is not assig... Remove this comment to see the full error message
	if (['production', 'test'].indexOf(process.env.NEXT_PUBLIC_NODE_ENV) > -1) {
		const log = {
			severity: level,
			text,
			category,
		};
		console.log(log);
	}
};
