/**
 * Created by shivam on 9/13/17.
 */
import sessionStore from 'sessionstorage';

const Sentry =
	process.env.PLATFORM === 'server'
		? {
				captureException: () => {},
		  }
		: require('@sentry/browser');

/* NOte:
 * Session storage gives at max 5mb, and is supported in mordern browsers only.
 * So be careful what kind of data you want to store here.
 */

export const clear = () => {
	sessionStore.clear();
};

export const read = key => {
	return sessionStore.getItem(key);
};

export const write = (key, value) => {
	try {
		sessionStore.setItem(key, value);
	} catch (e) {
		clear();
		Sentry.captureException(
			new Error('Session Store overflowed and cleared'),
		);
	}
};

export const remove = key => {
	sessionStore.removeItem(key);
};
