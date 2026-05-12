import { css } from '@headout/pixie/css';

export const galleryRiveDesktopStyles = css({
	position: 'absolute',
	width: '100%',
	height: '100%',
	pointerEvents: 'none',
	zIndex: 1,
	borderRadius: 16,
	overflow: 'hidden',
});

export const galleryRiveMobileStyles = css({
	position: 'absolute',
	width: '100%',
	aspectRatio: '1449 / 960',
	pointerEvents: 'none',
	zIndex: 1,
});
