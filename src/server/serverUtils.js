import EnvUtils from 'Utils/envUtils';

const winston = require('winston');
const { LoggingWinston } = require('@google-cloud/logging-winston');

// Instantiates a Winston Stackdriver Logging client
const gCloudWinstonLogger = new LoggingWinston({
	projectId: process.env.GCLOUD_PROJECT,
	credentials: process.env.GOOGLE_APPLICATION_CREDENTIALS,
	serviceContext: {
		service: `deimos-${process.env.NODE_ENV}`,
		version: process.env.RELEASE_VERSION,
		minorVersion: null,
	},
});

const Logger = winston.Logger;
const Console = winston.transports.Console;

const logLevel = process.env.LOG_LEVEL || 'info';

const consoleLogger = new Console({
	level: logLevel,
	timestamp: true,
	colorize: true,
});

const loggersForEnv =
	EnvUtils.isTestingViaJest() || EnvUtils.isDevelopmentEnvironment()
		? [consoleLogger, gCloudWinstonLogger]
		: [gCloudWinstonLogger];

class ServerUtils {
	static logger = new Logger({
		transports: loggersForEnv,
	});

	static getCurrentTime = () => new Date().getTime();

	static getCurrentUrl = req =>
		`${req.protocol}://${req.headers.host}${req.originalUrl}`;
}

export default ServerUtils;
