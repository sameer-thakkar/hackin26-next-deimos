import { sva } from '@headout/pixie/css';

export const progressBarStyles = sva({
	slots: [
		'storyProgressItem',
		'storyProgressItemInner',
		'storyInteractionsOverlay',
		'storyInteractionsItem',
	],
	base: {
		storyProgressItem: {
			flex: '1',
			backgroundColor: '[#ffffff4d]',
			borderRadius: 'radius.2',
			height: '2px',
		},
		storyProgressItemInner: {
			backgroundColor: 'semantic.text.white',
			height: '100%',
			transform: 'scaleX(var(--progressPercentage))',
			transformOrigin: 'left',
			transition: 'transform 0.3s ease-in-out',
		},
		storyInteractionsOverlay: {
			position: 'absolute',
			bottom: '0',
			left: '0',
			width: '100%',
			height: 'calc(100% - 70px)',
			zIndex: '5',
			display: 'flex',
			flexDirection: 'column',
		},
		storyInteractionsItem: {
			width: '100%',
			height: '100%',
			backgroundColor: 'transparent',
			flex: '1',
		},
	},
});
