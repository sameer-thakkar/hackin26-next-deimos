import { LOG_LEVELS } from 'Constants/constants';

interface ILogData {
	level?: keyof typeof LOG_LEVELS;
	message?: String;
	err?: unknown;
	category?: string;
}

export const sendLog = async ({
	level,
	message,
	err,
	category = null,
}: ILogData) => {
	if (typeof window !== 'undefined') return;
	const [{ getCoralogixLoggerInstance, getCoralogixSeverity }, { Log }] =
		await Promise.all([
			import(/* webpackChunkName: 'coralogix-module' */ './coralogix'),
			import(
				/* webpackChunkName: 'coralogix-logger' */ 'coralogix-logger'
			),
		]);

	let text = message;
	if (err instanceof Error) {
		const stringCustomProperties = JSON.stringify(err, null, 2);
		text = `${
			stringCustomProperties.length > 3 // avoids logging `{}`
				? stringCustomProperties + '\n'
				: ''
		}${err.stack}`;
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
