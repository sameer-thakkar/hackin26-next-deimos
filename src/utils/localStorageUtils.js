import * as Sentry from '@sentry/nextjs';
import lscache from 'lscache';
import * as store from 'store';

import { trackEvent } from 'Utils/analytics';

import {
	BOOKING_SELECTION_LSCACHE_EXPIRY,
	LSCACHE_PARAM,
	STORE_ENTITY_TYPE,
} from 'Constants/constants';

export const isEnabled = () => {
	return store.enabled;
};

export const clear = () => {
	if (isEnabled) {
		store.clear();
	}
};

export const read = (key, defaultVal = null) => {
	if (isEnabled()) {
		return store.get(key, defaultVal);
	}
	return null;
};

export const write = (key, value) => {
	if (isEnabled()) {
		try {
			store.set(key, value);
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
		store.remove(key);
	}
};

export const getAllBookingsFromStore = () => {
	const bookings = read(STORE_ENTITY_TYPE.BOOKINGS);
	if (bookings) {
		const bookingsMap = {};
		for (const bookingId of bookings) {
			bookingsMap[bookingId] = bookings[bookingId];
		}
		return bookingsMap;
	}
	return {};
};

export const storeDateSelection = (id, date) => {
	if (!lscache) return;

	trackEvent({
		eventName: 'LocalStorage Date Added',
		'Tour Group ID': id,
		Date: date,
	});
	lscache.setBucket(String(id));
	lscache.flushExpired();
	lscache.set(LSCACHE_PARAM.DATE, date, BOOKING_SELECTION_LSCACHE_EXPIRY);
};

export const readDateSelection = id => {
	if (!lscache) return null;

	lscache.setBucket(String(id));
	const date = lscache.get(LSCACHE_PARAM.DATE);

	const hasExpired = checkIfExpired(id, LSCACHE_PARAM.DATE);
	if (hasExpired) {
		trackEvent({
			eventName: 'Date Selection Expired',
			Date: date,
		});
	}

	if (date) {
		trackEvent({
			eventName: 'LocalStorage Date Loaded',
			'Tour Group ID': id,
			Date: date,
		});
	}
	return date;
};

export const storeTimeSelection = (id, time) => {
	if (!lscache) return;

	trackEvent({
		eventName: 'LocalStorage Time Added',
		'Tour Group ID': id,
		Time: time,
	});
	lscache.setBucket(String(id));
	lscache.flushExpired();
	lscache.set(LSCACHE_PARAM.TIME, time, BOOKING_SELECTION_LSCACHE_EXPIRY);
};

export const readTimeSelection = id => {
	if (!lscache) return null;

	lscache.setBucket(String(id));
	lscache.flushExpired();
	const time = lscache.get(LSCACHE_PARAM.TIME);
	if (time) {
		trackEvent({
			eventName: 'LocalStorage Time Loaded',
			'Tour Group ID': id,
			Time: time,
		});
	}
	return time;
};

export const storeTourDateSelection = (id, tourId, date) => {
	if (!lscache) return;

	trackEvent({
		eventName: 'LocalStorage Date Added',
		'Tour Group ID': id,
		'Tour ID': tourId,
		Date: date,
	});
	lscache.setBucket(`${id}-${tourId}`);
	lscache.flushExpired();
	lscache.set(LSCACHE_PARAM.DATE, date, BOOKING_SELECTION_LSCACHE_EXPIRY);
};

export const readTourDateSelection = (id, tourId) => {
	if (!lscache) return null;

	lscache.setBucket(`${id}-${tourId}`);
	lscache.flushExpired();
	const date = lscache.get(LSCACHE_PARAM.DATE);
	if (date) {
		trackEvent({
			eventName: 'LocalStorage Date Loaded',
			'Tour Group ID': id,
			'Tour ID': tourId,
			Date: date,
		});
	}
	return date;
};

export const storeTourTimeSelection = (id, tourId, time) => {
	if (!lscache) return;

	trackEvent({
		eventName: 'LocalStorage Time Added',
		'Tour Group ID': id,
		'Tour ID': tourId,
		Time: time,
	});
	lscache.setBucket(`${id}-${tourId}`);
	lscache.flushExpired();
	lscache.set(LSCACHE_PARAM.TIME, time, BOOKING_SELECTION_LSCACHE_EXPIRY);
};

export const readTourTimeSelection = (id, tourId) => {
	if (!lscache) return null;

	lscache.setBucket(`${id}-${tourId}`);
	lscache.flushExpired();
	const time = lscache.get(LSCACHE_PARAM.TIME);
	if (time) {
		trackEvent({
			eventName: 'LocalStorage Time Loaded',
			'Tour Group ID': id,
			'Tour ID': tourId,
			Time: time,
		});
	}
	return time;
};

const checkIfExpired = (bucket, key) => {
	// Prefix for all lscache keys
	const CACHE_PREFIX = 'lscache-';
	// Suffix for the key name on the expiration items in localStorage
	const CACHE_SUFFIX = '-cacheexpiration';
	const expiryKey = `${CACHE_PREFIX}${bucket}${key}${CACHE_SUFFIX}`;
	const expiry = store.get(expiryKey);
	const currentTime = Math.floor(new Date().getTime() / (60 * 1000));

	return !!expiry && currentTime >= expiry;
};

export const removeFromCache = (bucket, key) => {
	lscache.setBucket(String(bucket));
	lscache.remove(key);
};
