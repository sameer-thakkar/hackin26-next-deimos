import {
	isDevelopmentEnvironment,
	isProductionEnvironment,
	isServer,
} from './envUtils';

export const log = (...printStatement) => {
	if (isLogEnabled() && isDevelopmentEnvironment()) {
		console.log(...printStatement); // eslint-disable-line no-console
	}
};

export const prodLog = (...printStatement) => {
	console.log(...printStatement); // eslint-disable-line no-console
};

export const warn = (...printStatement) => {
	if (isLogEnabled() && !isProductionEnvironment()) {
		console.warn(...printStatement); // eslint-disable-line no-console
	}
};

export const logWithTime = (...printStatement) => {
	log(...printStatement, new Date().getTime());
};

export const error = (...err) => {
	if (
		(isServer() && !isDevelopmentEnvironment()) ||
		isProductionEnvironment()
	) {
		// TODO: log the error in sentry
	} else {
		console.error(...err); // eslint-disable-line no-console
	}
};

export const isLogEnabled = () => {
	return process.env.LOG === 'enable';
};
