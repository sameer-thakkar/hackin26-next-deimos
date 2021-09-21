/* Node Modules */
import * as winston from 'winston';
import { PapertrailTransport } from 'winston-papertrail-transport';

/* Utils */
import { getPapertrailConfig } from 'Utils/keyUtils';
import {
	getProductionEnvironmentName,
	isDevelopmentEnvironment,
} from 'Utils/envUtils';

class Papertrail {
	static config = getPapertrailConfig();

	static papertrailTransport = new PapertrailTransport({
		host: Papertrail.config.PAPER_TRAIL_HOST,
		port: Papertrail.config.PAPER_TRAIL_PORT,
		handleExceptions: true,
	});

	static logger = winston.createLogger({
		level: 'error',
		format: winston.format.combine(
			winston.format.errors({ stack: true }),
			winston.format.timestamp(),
			winston.format.colorize(),
			winston.format.printf(info => {
				const msg = info.message;
				const splatArgs = info[Symbol.for('splat')] || [];
				const rest = splatArgs.map(data => data).join(' ');
				return `${info.timestamp} - ${info.level}: ${msg} ${rest}`;
			}),
		),
		transports: [
			Papertrail.papertrailTransport,
			new winston.transports.Console({
				level: 'info',
				handleExceptions: true,
				json: false,
				colorize: true,
			}),
		],
		colorize: true,
		exitOnError: false,
	});

	static logError = (label, errorMessage, errorStack) => {
		const labelWithEnv = `${getProductionEnvironmentName()} -  ${label}`;
		if (!isDevelopmentEnvironment())
			Papertrail.logger.error(labelWithEnv, errorMessage, errorStack);
	};
}

export default Papertrail;
