import { DEVICE_TYPE } from 'Constants/constants';
import DesktopTemplate from '../components/desktop/template';
import MobileTemplate from '../components/mobile/template';

class Template {
	static renderCriticalPage({ deviceType }) {
		if (deviceType === DEVICE_TYPE.DESKTOP) {
			return DesktopTemplate.renderCriticalPage();
		}
		return MobileTemplate.renderCriticalPage();
	}

	static renderPage({
		html = '',
		preloadedState = {},
		title = 'Headout',
		canonicalUrl,
		metaTags,
		metaDescription,
		styling = [],
		scripts = [],
		deviceType,
	}) {
		if (deviceType === DEVICE_TYPE.DESKTOP) {
			return DesktopTemplate.renderPage({
				html,
				preloadedState,
				title,
				canonicalUrl,
				metaTags,
				metaDescription,
				styling,
				scripts,
				deviceType,
			});
		}
		return MobileTemplate.renderPage({
			html,
			preloadedState,
			title,
			canonicalUrl,
			metaTags,
			metaDescription,
			styling,
			scripts,
			deviceType,
		});
	}
}

export default Template;
