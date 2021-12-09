import PlatformUtils from 'Utils/platformUtils';
/* eslint-disable new-cap */
import { deviceActions } from 'Actions/device';


export const deviceStore = (state = {  }, action) => {
	switch (action.type) {
		case deviceActions.SET_USER_AGENT: {
			const { userAgent, host } = action;
			return {
			    ...state,
			    'host': host,
				userAgent,
				deviceType: PlatformUtils.detectDevice(userAgent),
				isBot: PlatformUtils.isBot(userAgent)
			};
		}
		default:
			return state;
	}
};
