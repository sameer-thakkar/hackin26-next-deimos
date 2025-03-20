// @ts-nocheck
import { CoralogixLogger, LoggerConfig, Severity } from 'coralogix-logger';

import { LOG_LEVELS } from 'Constants/constants';

export const getCoralogixLoggerInstance = (): CoralogixLogger => {
	if (global['coralogixLoggerInstance'])
		return global['coralogixLoggerInstance'];

	const config = new LoggerConfig({
		applicationName: 'deimos',
		privateKey: process.env.CORALOGIX_PRIVATE_KEY,
		subsystemName: process.env.NEXT_PUBLIC_NODE_ENV,
	});

	CoralogixLogger.configure(config);
	const coralogixLoggerInstance: CoralogixLogger = new CoralogixLogger(
		'Deimos Logs',
	);

	global['coralogixLoggerInstance'] = coralogixLoggerInstance;
	return coralogixLoggerInstance;
};

export const getCoralogixSeverity = (level: String) => {
	let logSeverity: Severity;
	switch (level) {
		case LOG_LEVELS.ERROR:
			logSeverity = Severity.error;
			break;
		case LOG_LEVELS.WARNING:
			logSeverity = Severity.warning;
			break;
		case LOG_LEVELS.CRITICAL:
			logSeverity = Severity.critical;
			break;
		case LOG_LEVELS.VERBOSE:
			logSeverity = Severity.verbose;
			break;
		default:
			logSeverity = Severity.info;
	}
	return logSeverity;
};
