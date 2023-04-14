import { SESSION_TIME, TIME } from 'Constants/constants';

import { read, write } from './localStorageUtils';

export const getSessionDuration = () => {
	// @ts-expect-error TS(2554): Expected 0-1 arguments, but got 2.
	return Date.now() - Number(read(SESSION_TIME.START_TIME), 10);
};

export const getSessionLastUpdateDuration = () => {
	// @ts-expect-error TS(2554): Expected 0-1 arguments, but got 2.
	return Date.now() - Number(read(SESSION_TIME.LAST_UPDATE_TIME), 10);
};

export const initSession = () => {
	// const date = new Date();
	// date.setTime(date.getTime() + expiryTime);

	// If start_time key is already present then create/update last_update_time key else create start_time key
	if (
		read(SESSION_TIME.START_TIME) &&
		Date.now() -
			Number(read(SESSION_TIME.START_TIME) < 20 * TIME.IN_MINUTES)
	) {
		write(SESSION_TIME.LAST_UPDATE_TIME, Date.now());
	} else {
		const currentTime = Date.now();
		write(SESSION_TIME.START_TIME, currentTime);
		write(SESSION_TIME.LAST_UPDATE_TIME, currentTime);
	}
};
