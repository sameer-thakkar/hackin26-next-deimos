/**
 * Created by shivam on 9/13/17.
 */
import sessionStore from 'sessionstorage';

const Raven =
	process.env.PLATFORM === 'server'
		? {
				captureException: () => {},
		  }
		: require('raven-js');

class SessionStore {
	/* NOte:
	 * Session storage gives at max 5mb, and is supported in mordern browsers only.
	 * So be careful what kind of data you want to store here.
	 */

	static clear() {
		sessionStore.clear();
	}

	static read(key) {
		return sessionStore.getItem(key);
	}

	static write(key, value) {
		try {
			sessionStore.setItem(key, value);
		} catch (e) {
			SessionStore.clear();
			Raven.captureException(
				new Error('Session Store overflowed and cleared'),
			);
		}
	}

	static remove(key) {
		sessionStore.removeItem(key);
	}
}

export default SessionStore;
