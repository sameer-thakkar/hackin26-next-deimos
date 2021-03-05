import * as storejs from 'store';
import { fromJS, Map } from 'immutable';
import { STORE_ENTITY_TYPE } from 'Constants/constants';

const Sentry =
	process.env.PLATFORM === 'server'
		? {
				captureException: () => {},
		  }
		: require('@sentry/browser');

export const isEnabled = () => {
	return storejs.enabled;
};

export const clear = () => {
	if (isEnabled) {
		storejs.clear();
	}
};

export const read = (key, defaultVal = null) => {
	if (isEnabled()) {
		return storejs.get(key, defaultVal);
	}
	return null;
};

export const write = (key, value) => {
	if (isEnabled()) {
		try {
			storejs.set(key, value);
		} catch (e) {
			clear();
			Sentry.captureException(
				new Error('Local Store overflowed and cleared'),
			);
		}
	}
};

export const remove = key => {
	if (read(key) !== null) {
		storejs.remove(key);
	}
};

export const getAllBookingsFromStore = () => {
	const bookings = read(STORE_ENTITY_TYPE.BOOKINGS);
	if (bookings) {
		const bookingsMap = {};
		for (const bookingId of bookings) {
			bookingsMap[bookingId] = bookings[bookingId];
		}
		return fromJS(bookingsMap);
	}
	return new Map({});
};
