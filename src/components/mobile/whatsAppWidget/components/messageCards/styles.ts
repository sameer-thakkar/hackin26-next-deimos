import { sva } from '@headout/pixie/css';

export const messageCardsStyles = sva({
	slots: ['wrapper', 'messageCardsContainer'],
	base: {
		wrapper: {
			width: '100%',
			height: 'max-content',
			paddingBottom: 'space.14',
		},
		messageCardsContainer: {
			width: 'calc(100% - 1px)',
			margin: '0 auto',
			height: 'max-content',
			overflow: 'hidden',
		},
	},
});
