import PlatformUtils from 'Utils/platformUtils';
/* eslint-disable new-cap */
import { deviceActions } from 'Actions/device';
import { DeviceStore } from 'Models/store/device';

const initialState = new DeviceStore();

export const deviceStore = (state = initialState, action) => {
	switch (action.type) {
		case deviceActions.SET_USER_AGENT: {
			const { userAgent, host } = action;
			return state
				.set('host', host)
				.set('userAgent', userAgent)
				.set('deviceType', PlatformUtils.detectDevice(userAgent))
				.set('isBot', PlatformUtils.isBot(userAgent));
		}
		default:
			return state;
	}
};
