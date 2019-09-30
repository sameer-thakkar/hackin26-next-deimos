import EnvUtils from './envUtils';

export const getFullStoryUrl = () => {
	if (EnvUtils.isServer()) {
		return null;
	}
	if (
		!window ||
		!window.FS ||
		typeof window.FS.getCurrentSessionURL !== 'function'
	) {
		return null;
	}
	return window.FS.getCurrentSessionURL(true);
};
