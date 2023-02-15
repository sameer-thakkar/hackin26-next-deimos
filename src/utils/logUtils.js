import {
	isDevelopmentEnvironment,
	isProductionEnvironment,
	isServer,
} from './envUtils';
import { getPostRequest } from './fetchUtils';
import { debounce } from './gen';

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

export const formatLog = (message, meta) => {
	return `${message}\n${JSON.stringify(meta, null, 2)}`;
};

export const isLogEnabled = () => {
	return process.env.LOG === 'enable';
};

/*
Util method to log to logging engine from client
From server you can directly log with papertrail lib
but for client side error you have to go with api route
Added buffer support, so it doesn't call api as soon as it receives
Experimental: use it with caution
*/
export const logClientMessages = (() => {
	let errQueue = [];
	async function captureException(errQueue) {
		try {
			const request = getPostRequest(errQueue);
			await fetch(`/feapi/capture-exception/`, request);
			return true;
		} catch (e) {
			return false;
		} finally {
			errQueue = [];
		}
	}
	const debouncedCaptureException = debounce(captureException, 1000);
	return async (title, metaData) => {
		errQueue.push({ title, meta: metaData });
		debouncedCaptureException([...errQueue]);
	};
})();
