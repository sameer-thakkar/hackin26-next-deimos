import { sva } from '@headout/pixie/css';

export const mediaSlideStyles = sva({
	slots: ['root', 'rootActive'],

	base: {
		root: {
			position: 'absolute',
			top: '0',
			left: '0',
			width: '100%',
			height: '100%',
			opacity: 'opacity.0',
			transition: 'opacity 0.6s ease-in-out',
			pointerEvents: 'none',

			'& > div': {
				width: '100% !important',
				height: '100% !important',
			},

			'& .video-container': {
				width: '100% !important',
				height: '100% !important',
				justifyItems: 'stretch !important',
			},

			'& img, & video': {
				width: '100% !important',
				height: '100% !important',
				objectFit: 'cover !important',
			},

			'& picture': {
				display: 'block',
				width: '100%',
				height: '100%',
			},
		},

		rootActive: {
			opacity: 'opacity.100 !important',
			pointerEvents: 'auto !important',
		},
	},

	variants: {},

	defaultVariants: {},
});
