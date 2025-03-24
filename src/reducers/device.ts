import { deviceActions } from 'Actions/device';

export const deviceStore = (state = {}, action: any) => {
	switch (action.type) {
		case deviceActions.SET_USER_AGENT: {
			const {
				userAgent,
				host,
				deviceType,
				countryCode,
				isUABot,
				channel,
			} = action;
			return {
				...state,
				host,
				userAgent,
				deviceType,
				countryCode,
				isBot: isUABot,
				channel,
			};
		}
		case deviceActions.SET_CLOUDFRONT_COUNTRY: {
			const { cloudFrontCountry } = action;
			return {
				...state,
				cloudFrontCountry,
			};
		}
		default:
			return state;
	}
};
