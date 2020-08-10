import { isProductionEnvironment, isTestingEnvironment } from './envUtils';
import {
	AMPLITUDE_KEY,
	DEVICE_TYPE,
	FEEFO_KEY,
	GA_KEY_DEV,
	GA_KEY_PROD,
	GCLOUD_KEY,
	GOOGLE_AUTH_CLIENT_ID,
	GTM_AUTH_DEV,
	GTM_AUTH_PROD,
	GTM_KEY_EXT,
	GTM_KEY_PROD,
	GTM_PREVIEW_DEV,
	GTM_PREVIEW_PROD,
	LIVE_CHAT_LICENCE_KEY,
	PAPERTRAIL_CONFIG,
	SEGMENT_KEY_DEV,
	SEGMENT_KEY_PROD,
	SMARTLOOK_KEY,
	GTM_KEY_ONLINE_TICKETS_PROD,
	GTM_ONLINE_TICKETS_PREVIEW_PROD,
	GTM_ONLINE_TICKETS_AUTH_PROD,
} from 'Constants/constants';

export const getSegmentKey = (deviceType = DEVICE_TYPE.DESKTOP) => {
	if (isProductionEnvironment()) {
		return SEGMENT_KEY_PROD[deviceType];
	}
	return SEGMENT_KEY_DEV[deviceType];
};

export const getGAKey = (deviceType = DEVICE_TYPE.DESKTOP) => {
	if (isProductionEnvironment()) {
		return GA_KEY_PROD[deviceType];
	}
	return GA_KEY_DEV[deviceType];
};

export const getAdWordsIdMCC = () => {
	if (isProductionEnvironment()) {
		return 'AW-947283925';
	}
	return 'AW-839086444';
};

export const getAdWordsIdNY = () => {
	if (isProductionEnvironment()) {
		return 'AW-948752315';
	}
	return 'AW-839086444';
};

export const getFBAppId = () => {
	if (isProductionEnvironment()) {
		return '514573102040959';
	} else if (isTestingEnvironment()) {
		return '570705863094349';
	}
	return '570705863094349';
};

export const getFBPageId = () => {
	if (isProductionEnvironment()) {
		return '533524753417048';
	} else if (isTestingEnvironment()) {
		return '212512279281275';
	}
	return '212512279281275';
};

export const getGoogleAppClientId = () => GOOGLE_AUTH_CLIENT_ID;

export const getFeefoKey = () => {
	if (isProductionEnvironment()) {
		return FEEFO_KEY;
	}
	return '';
};

export const getSmartLookKey = () => SMARTLOOK_KEY;

export const getGTMKey = (deviceType = DEVICE_TYPE.DESKTOP, host) => {
	if (host === 'book.online-tickets.co') {
		return GTM_KEY_ONLINE_TICKETS_PROD[deviceType];
	}

	return GTM_KEY_PROD[deviceType];
};

export const getGTMAuth = host => {
	if (host === 'book.online-tickets.co') {
		return GTM_ONLINE_TICKETS_AUTH_PROD;
	}

	if (isProductionEnvironment()) {
		return GTM_AUTH_PROD;
	}
	return GTM_AUTH_DEV;
};

export const getGTMPreview = host => {
	if (host === 'book.online-tickets.co') {
		return GTM_ONLINE_TICKETS_PREVIEW_PROD;
	}

	if (isProductionEnvironment()) {
		return GTM_PREVIEW_PROD;
	}
	return GTM_PREVIEW_DEV;
};

export const getExternalGTMKey = host => {
	switch (host) {
		case 'book.tickets.co.uk':
			return GTM_KEY_EXT.LTD;
		default:
			return null;
	}
};

export const getAmplitudeKey = () => {
	if (isProductionEnvironment()) {
		return AMPLITUDE_KEY.PROD;
	}
	return AMPLITUDE_KEY.SANDBOX;
};

export const getGCloudApiKey = () => {
	if (isProductionEnvironment()) {
		return GCLOUD_KEY.PROD;
	} else if (isTestingEnvironment()) {
		return GCLOUD_KEY.TEST;
	}
	return GCLOUD_KEY.DEV;
};

export const getPaperTrailConfig = () => PAPERTRAIL_CONFIG;
export const getLiveChatLicenceKey = () => LIVE_CHAT_LICENCE_KEY;
