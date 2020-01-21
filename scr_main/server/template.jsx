import { DEVICE_TYPE } from 'Constants/constants';
import DesktopTemplate from './desktop/template';
import MobileTemplate from './mobile/template';

class Template {
	static renderCriticalPage({
		deviceType,
		host,
		isBot,
		isWhitelabelHost,
		styles,
	}) {
		if (deviceType === DEVICE_TYPE.DESKTOP) {
			return DesktopTemplate.renderCriticalPage({
				host,
				isBot,
				isWhitelabelHost,
				styles,
			});
		}
		return MobileTemplate.renderCriticalPage({
			host,
			isBot,
			isWhitelabelHost,
			styles,
		});
	}

	static renderStore({
		preloadedState = {},
		deviceType,
		isBot,
		isWhitelabelHost,
	}) {
		if (deviceType === DEVICE_TYPE.DESKTOP) {
			return DesktopTemplate.renderStore({
				preloadedState,
				isBot,
				isWhitelabelHost,
			});
		}
		return MobileTemplate.renderStore({
			preloadedState,
			isBot,
			isWhitelabelHost,
		});
	}

	static renderPage({
		html = '',
		title = 'Headout',
		ampUrl,
		isNoIndex,
		canonicalUrl,
		metaTags,
		metaDescription,
		scripts = [],
		deviceType,
		host,
		currentUrl,
	}) {
		if (deviceType === DEVICE_TYPE.DESKTOP) {
			return DesktopTemplate.renderPage({
				html,
				title,
				ampUrl,
				canonicalUrl,
				isNoIndex,
				metaTags,
				metaDescription,
				scripts,
				deviceType,
				host,
				currentUrl,
			});
		}
		return MobileTemplate.renderPage({
			html,
			title,
			ampUrl,
			canonicalUrl,
			isNoIndex,
			metaTags,
			metaDescription,
			scripts,
			deviceType,
			host,
			currentUrl,
		});
	}
}

export default Template;
