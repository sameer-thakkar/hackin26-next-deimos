import EnvUtils from 'Utils/envUtils';

const winston = require('winston');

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
		? [consoleLogger]
		: [];

class ServerUtils {
	static logger = new Logger({
		transports: loggersForEnv,
	});

	static getCurrentTime = () => new Date().getTime();

	static getCurrentUrl = req =>
		`${req.protocol}://${req.headers.host}${req.originalUrl}`;
}

export default ServerUtils;
