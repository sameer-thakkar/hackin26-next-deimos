import LocalStoreUtils from './localStoreUtils';
import { SESSION_TIME, TIME } from 'Constants/constants';

class SessionUtils {
	static getSessionDuration() {
		return (
			Date.now() -
			Number(LocalStoreUtils.read(SESSION_TIME.START_TIME), 10)
		);
	}

	static getSessionLastUpdateDuration() {
		return (
			Date.now() -
			Number(LocalStoreUtils.read(SESSION_TIME.LAST_UPDATE_TIME), 10)
		);
	}

	static initSession() {
		const date = new Date();
		date.setTime(date.getTime() + SessionUtils.expiryTime);

		// If start_time key is already present then create/update last_update_time key else create start_time key
		if (
			LocalStoreUtils.read(SESSION_TIME.START_TIME) &&
			Date.now() -
				Number(
					LocalStoreUtils.read(SESSION_TIME.START_TIME) <
						20 * TIME.IN_MINUTES,
				)
		) {
			LocalStoreUtils.write(SESSION_TIME.LAST_UPDATE_TIME, Date.now());
		} else {
			const currentTime = Date.now();
			LocalStoreUtils.write(SESSION_TIME.START_TIME, currentTime);
			LocalStoreUtils.write(SESSION_TIME.LAST_UPDATE_TIME, currentTime);
		}
	}
}

export default SessionUtils;
