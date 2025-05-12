import { sva } from '@headout/pixie/css';

export const storyStyles = sva({
	slots: [
		'storyContainer',
		'storyHeader',
		'storyProgressContainer',
		'storyProgress',
		'storyInteractionsOverlay',
		'storyInteractionsItem',
	],
	base: {
		storyContainer: {
			width: '100%',
			height: '100%',
			position: 'absolute',
			top: '0',
			left: '0',
			backgroundColor: 'core.primary.black',
		},
		storyHeader: {
			position: 'absolute',
			top: '1rem',
			left: '1rem',
			zIndex: '3',
		},
		storyProgressContainer: {
			position: 'absolute',
			top: '0',
			left: '0',
			zIndex: '12',
			width: '100%',
		},
		storyProgress: {
			display: 'flex',
			gap: 'space.2',
			width: '100%',
			height: '100%',
			padding: '0.5rem',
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
