import { sva } from '@headout/pixie/css';

export const gradientBackgroundBoxStyles = sva({
	slots: ['container', 'circle'],
	base: {
		container: {
			zIndex: '0',
			width: '100%',
			height: '100%',
			top: '0',
			left: '0',
			bottom: '0',
			right: '0',
			position: 'absolute',
		},
		circle: {
			position: 'absolute',
			borderRadius: '50%',
		},
	},
});
