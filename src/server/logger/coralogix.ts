import { CoralogixLogger, LoggerConfig, Severity } from 'coralogix-logger';

import { LOG_LEVELS } from 'Constants/constants';

export const getCoralogixLoggerInstance = (): CoralogixLogger => {
	// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
	if (global['coralogixLoggerInstance'])
		// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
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

	// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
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
