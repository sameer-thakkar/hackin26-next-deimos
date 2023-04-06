import { isServer } from './envUtils';
import { error } from './logUtils';

export const handleFullScreenError = () =>
	error(
		'Fullscreen mode can only be initiated by a user gesture, not upon directly landing on a page.',
	);

export const requestFullScreen = () => {
	if (isServer()) {
		return;
	}
	const body = document.documentElement;
	try {
		if (body.requestFullscreen) {
			body.requestFullscreen().catch(handleFullScreenError);
		} else if ((body as any).webkitSupportsFullscreen) {
			(body as any).webkitEnterFullscreen().catch(handleFullScreenError);
		} else if ((body as any).webkitRequestFullscreen) {
			(body as any).webkitRequestFullscreen().catch(handleFullScreenError);
		} else if ((body as any).mozRequestFullscreen) {
			(body as any).mozRequestFullscreen().catch(handleFullScreenError);
// @ts-expect-error TS(2551): Property 'msRequestFullscreen' does not exist on t... Remove this comment to see the full error message
		} else if (body.msRequestFullscreen) {
// @ts-expect-error TS(2551): Property 'msRequestFullscreen' does not exist on t... Remove this comment to see the full error message
			body.msRequestFullscreen().catch(handleFullScreenError);
		}
	} catch (error) {
		(error as any)('Fullscreen mode is not supported');
	}
};

export default { requestFullScreen, handleFullScreenError };
