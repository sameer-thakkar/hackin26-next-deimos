import EnvUtils from './envUtils';
import LogUtils from './logUtils';

export const handleFullScreenError = () =>
	LogUtils.error(
		'Fullscreen mode can only be initiated by a user gesture, not upon directly landing on a page.',
	);

export const requestFullScreen = () => {
	if (EnvUtils.isServer()) {
		return;
	}
	const body = document.documentElement;
	try {
		if (body.requestFullscreen) {
			body.requestFullscreen().catch(handleFullScreenError);
		} else if (body.webkitSupportsFullscreen) {
			body.webkitEnterFullscreen().catch(handleFullScreenError);
		} else if (body.webkitRequestFullscreen) {
			body.webkitRequestFullscreen().catch(handleFullScreenError);
		} else if (body.mozRequestFullscreen) {
			body.mozRequestFullscreen().catch(handleFullScreenError);
		} else if (body.msRequestFullscreen) {
			body.msRequestFullscreen().catch(handleFullScreenError);
		}
	} catch (error) {
		LogUtils.error('Fullscreen mode is not supported');
	}
};

export default { requestFullScreen, handleFullScreenError };
