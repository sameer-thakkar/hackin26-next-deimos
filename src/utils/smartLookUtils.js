import { isServer } from './envUtils';

export const getSmartLookUrl = () => {
	if (isServer()) {
		return null;
	}
	return window && window.smartlook && window?.smartlook?.playUrl;
};
