import { sva } from '@headout/pixie/css';

// Overrides Masthead's default z-index stacking so the content wrapper
// sits above the background image/video layer.
export const mastheadOverrideStyles = sva({
	slots: ['background', 'contentWrapper'],
	base: {
		background: {
			zIndex: '[0]',
		},
		contentWrapper: {
			position: 'relative',
			zIndex: '[2]',
		},
	},
}).raw();
