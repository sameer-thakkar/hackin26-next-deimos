import { isProductionEnvironment, isTestingEnvironment } from './envUtils';
import {
	DEVICE_TYPE,
	GCLOUD_KEY,
	GOOGLE_AUTH_CLIENT_ID,
	GTM_AUTH_DEV,
	GTM_AUTH_PROD,
	GTM_KEY_EXT,
	GTM_KEY_PROD,
	GTM_PREVIEW_DEV,
	GTM_PREVIEW_PROD,
	LIVE_CHAT_LICENCE_KEY,
	SMARTLOOK_KEY,
	ALGOLIA_API_KEYS,
} from 'Constants/constants';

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

export const getSmartLookKey = () => SMARTLOOK_KEY;

export const getGTMKey = (deviceType = DEVICE_TYPE.DESKTOP) => {
	return GTM_KEY_PROD[deviceType];
};

export const getGTMAuth = () => {
	if (isProductionEnvironment()) {
		return GTM_AUTH_PROD;
	}
	return GTM_AUTH_DEV;
};

export const getGTMPreview = () => {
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

export const getGCloudApiKey = () => {
	if (isProductionEnvironment()) {
		return GCLOUD_KEY.PROD;
	} else if (isTestingEnvironment()) {
		return GCLOUD_KEY.TEST;
	}
	return GCLOUD_KEY.DEV;
};

export const getLiveChatLicenceKey = () => LIVE_CHAT_LICENCE_KEY;

export const getAlgoliaConfig = () => ({
	SEARCH_API: ALGOLIA_API_KEYS.SEARCH_API_KEY,
	APPLICATION_ID: ALGOLIA_API_KEYS.APPLICATION_KEY,
});
