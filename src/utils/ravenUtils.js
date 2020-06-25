import Raven from 'raven-js';
import PlatformUtils from './platformUtils';
import { NODE_ENV } from 'Constants/constants';

class RavenUtils {
	static init() {
		Raven.config(RavenUtils.getClientDSN(PlatformUtils.detectDevice()), {
			logger: 'logger',
			autoBreadcrumbs: {
				xhr: true, // XMLHttpRequest
				console: false, // console logging
				dom: true, // DOM interactions, i.e. clicks/typing
				location: true, // url changes, including pushState/popState
			},
			environment: process.env.NODE_ENV,
			release: process.env.RELEASE_VERSION,
			shouldSendCallback: () => process.env.NODE_ENV !== NODE_ENV.DEV,
			ignoreUrls: [/https?:\/\/(www\.)?localhost\.com/],
		}).install();
	}

	static getClientDSN(deviceType) {
		if (deviceType === 'MOBILE') {
			if (process.env.NODE_ENV === 'production') {
				return 'https://11a97da6d493404587abf39b4d644e81@sentry.io/102598';
			}
			return 'https://95a32a8aa31e44a9b70a5b5682dbe5d3@sentry.io/102609';
		}
		if (process.env.NODE_ENV === 'production') {
			return 'https://1d3c8e37d86e406db288e2b2320d29c1@sentry.io/98800';
		} else if (process.env.NODE_ENV === 'test') {
			return 'https://03068cee97d54cc09bc29cd814ee04df@sentry.io/102602';
		}
		return 'https://bc37303e9fc44ae9a7a331dfb6a00b18@sentry.io/98817';
	}

	static getServerDSN() {
		if (process.env.NODE_ENV === 'production') {
			return 'https://9efb8f7582404f1db4fc1067b7c50bbe:36e5984277c542b8a8d501ffa697d215@sentry.io/112071';
		}
		return 'https://327c2d00c6f04f2c913a4c1a7ff288ee:6dc8256af0da457da791e06532f6f937@sentry.io/112178';
	}
}

export default RavenUtils;
