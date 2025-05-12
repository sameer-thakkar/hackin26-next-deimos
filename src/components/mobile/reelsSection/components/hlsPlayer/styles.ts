import { sva } from '@headout/pixie/css';

export const hlsPlayerStyles = sva({
	slots: ['hlsPlayerContainer', 'spinner', 'overlayThumbnail', 'video'],
	base: {
		hlsPlayerContainer: {
			position: 'relative',
			width: '100%',
			height: '100%',
			backgroundColor: 'core.primary.black',
			overflow: 'hidden',

			'& .plyr': {
				width: '100%',
				height: '100%',
			},
		},
		spinner: {
			border: '4px solid rgba(0, 0, 0, 0.1)',
			borderTop: '4px solid #000',
			borderRadius: 'radius.50p',
			width: '[24px]',
			height: '[24px]',
			animation: 'spin 1s linear infinite',
		},
		overlayThumbnail: {
			position: 'absolute',
			top: 0,
			left: 0,
			width: '100%',
			height: '100%',
			backgroundImage: 'var(--backgroundImage)',
			backgroundSize: 'cover',
			backgroundPosition: 'center',
			zIndex: 2,
			opacity: 'var(--opacity)',
			transition: 'opacity 150ms ease-out',
			backgroundColor: 'var(--backgroundColor)',
		},
		video: {
			width: '100%',
			height: '100%',
			objectFit: 'cover',
			zIndex: 1,
			position: 'absolute',
			top: 0,
			left: 0,
		},
	},
});
