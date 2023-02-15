import { LOG_LEVELS } from 'Constants/constants';
import { Log } from 'coralogix-logger';

import { getCoralogixLoggerInstance, getCoralogixSeverity } from './coralogix';

interface ILogData {
	level?: keyof typeof LOG_LEVELS;
	message?: String;
	err?: unknown;
	category?: string;
}

export const sendLog = ({ level, message, err, category = null }: ILogData) => {
	if (typeof window !== 'undefined') return;

	let text = message;
	if (err instanceof Error) {
		text = err.stack;
	}
	if (['production', 'test'].indexOf(process.env.NEXT_PUBLIC_NODE_ENV) > -1) {
		const log = new Log({
			severity: getCoralogixSeverity(level),
			text,
			category,
		});
		getCoralogixLoggerInstance().addLog(log);
	}
};
